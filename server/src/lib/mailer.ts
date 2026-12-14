import { readFile, writeFile } from 'node:fs/promises';
import nodemailer from 'nodemailer';
import { env } from './env.js';
import { MESSAGES_FILE } from './paths.js';
import type { ContactInput } from './schemas.js';

interface StoredMessage extends Omit<ContactInput, 'company'> {
  id: string;
  receivedAt: string;
}

let writeQueue: Promise<void> = Promise.resolve();

async function saveToFile(input: ContactInput): Promise<void> {
  const entry: StoredMessage = {
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email,
    message: input.message,
    receivedAt: new Date().toISOString(),
  };
  // Serialise writes so two submissions at once can't clobber each other.
  writeQueue = writeQueue.then(async () => {
    let existing: StoredMessage[] = [];
    try {
      existing = JSON.parse(await readFile(MESSAGES_FILE, 'utf8')) as StoredMessage[];
    } catch {
      existing = [];
    }
    existing.push(entry);
    await writeFile(MESSAGES_FILE, JSON.stringify(existing, null, 2));
  });
  return writeQueue;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

async function sendEmail(input: ContactInput): Promise<void> {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, CONTACT_TO } = env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !CONTACT_TO) {
    throw new Error('CONTACT_MODE=email but SMTP_HOST, SMTP_USER, SMTP_PASS or CONTACT_TO is missing in .env');
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT ?? 465,
    secure: SMTP_SECURE,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({
    from: `"Portfolio contact" <${SMTP_USER}>`,
    to: CONTACT_TO,
    replyTo: `"${input.name.replace(/"/g, '')}" <${input.email}>`,
    subject: `New message from ${input.name}`,
    text: `${input.message}\n\n— ${input.name} (${input.email})`,
    html: `<p>${escapeHtml(input.message).replace(/\n/g, '<br>')}</p><p>— ${escapeHtml(input.name)} (${escapeHtml(input.email)})</p>`,
  });
}

async function sendWithResend(input: ContactInput): Promise<void> {
  const { RESEND_API_KEY, RESEND_FROM, CONTACT_TO } = env;
  if (!RESEND_API_KEY || !CONTACT_TO) throw new Error('CONTACT_MODE=resend but RESEND_API_KEY or CONTACT_TO is missing');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: RESEND_FROM,
      to: [CONTACT_TO],
      reply_to: input.email,
      subject: `New message from ${input.name}`,
      text: `${input.message}\n\n— ${input.name} (${input.email})`,
      html: `<p>${escapeHtml(input.message).replace(/\n/g, '<br>')}</p><p>— ${escapeHtml(input.name)} (${escapeHtml(input.email)})</p>`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.CONTACT_TO);

export async function deliverContact(input: ContactInput): Promise<void> {
  if (env.CONTACT_MODE === 'resend') {
    if (!env.RESEND_API_KEY || !env.CONTACT_TO) {
      console.warn('CONTACT_MODE=resend but RESEND_API_KEY or CONTACT_TO is missing; saving the message to data/messages.json instead.');
      await saveToFile(input);
    } else {
      await sendWithResend(input);
    }
  } else if (env.CONTACT_MODE === 'email' && !smtpReady) {
    // Don't fail the visitor's message because email isn't set up yet: keep it on disk instead.
    console.warn('CONTACT_MODE=email but SMTP settings are incomplete; saving the message to data/messages.json instead.');
    await saveToFile(input);
  } else if (env.CONTACT_MODE === 'email') {
    await sendEmail(input);
  } else {
    await saveToFile(input);
  }
}
