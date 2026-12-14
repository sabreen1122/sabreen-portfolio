// Vercel function for the contact form (POST /api/contact).
// Same rules and replies as the Express route in server/src/routes/contact.ts:
// validates the fields, ignores bots that fill the hidden "company" field, limits
// each visitor to 5 messages per 15 minutes, and emails the message through Resend.
// Needs RESEND_API_KEY and CONTACT_TO in the Vercel project's environment variables.

type FieldErrors = Partial<Record<'name' | 'email' | 'message', string[]>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 15 * 60 * 1000;
const LIMIT = 5;
const hits = new Map<string, number[]>();
// Read env through globalThis so this file needs no Node type packages to compile.
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** Best-effort rate limit (per function instance). */
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > LIMIT;
}

function validate(body: Record<string, unknown>) {
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  const name = str(body.name);
  const email = str(body.email);
  const message = str(body.message);
  const errors: FieldErrors = {};
  if (name.length < 2) errors.name = ['Enter at least 2 characters.'];
  else if (name.length > 80) errors.name = ['Keep your name under 80 characters.'];
  if (!EMAIL.test(email) || email.length > 120) errors.email = ['Enter a valid email address.'];
  if (message.length < 10) errors.message = ['Write at least 10 characters so I know how to help.'];
  else if (message.length > 2000) errors.message = ['Keep your message under 2,000 characters.'];
  return { name, email, message, errors };
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'POST') return json({ error: 'Not found.' }, 404);

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (rateLimited(ip)) return json({ error: 'Too many messages from this connection. Try again in 15 minutes.' }, 429);

    const raw = await request.text();
    if (raw.length > 20_000) return json({ error: 'That message is too long.' }, 413);
    let body: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(raw);
      body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return json({ error: 'Some fields need attention.', fieldErrors: {} }, 400);
    }

    const { name, email, message, errors } = validate(body);
    if (Object.keys(errors).length) return json({ error: 'Some fields need attention.', fieldErrors: errors }, 400);

    // Bots fill the hidden honeypot field; pretend success so they move on.
    if (typeof body.company === 'string' && body.company.length > 0) return json({ ok: true });

    const key = env.RESEND_API_KEY;
    const to = env.CONTACT_TO;
    if (!key || !to) {
      console.error('Contact form: RESEND_API_KEY or CONTACT_TO is not set in Vercel.');
      return json({ error: 'Something went wrong on the server. Try again, or email me directly.' }, 500);
    }

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.RESEND_FROM || 'Portfolio contact <onboarding@resend.dev>',
          to: [to],
          reply_to: email,
          subject: `New message from ${name}`,
          text: `${message}\n\n— ${name} (${email})`,
          html: `<p>${escapeHtml(message).replace(/\n/g, '<br>')}</p><p>— ${escapeHtml(name)} (${escapeHtml(email)})</p>`,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return json({ ok: true }, 201);
    } catch (err) {
      console.error('Contact form: could not send the email.', err);
      return json({ error: 'Something went wrong on the server. Try again, or email me directly.' }, 500);
    }
  },
};
