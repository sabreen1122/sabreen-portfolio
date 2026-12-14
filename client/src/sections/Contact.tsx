import { Check, Copy, FileDown, LoaderCircle, Send } from 'lucide-react';
import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from 'react';
import { DoodleLayer } from '../components/Doodles';
import { Reveal } from '../components/Reveal';
import { SocialIcon } from '../components/SocialIcon';
import { useToast } from '../components/toast-context';
import { profile, socials } from '../data/site';
import { ApiError, sendContact } from '../lib/api';
import type { ContactField, FieldErrors } from '../types';

type Values = Record<ContactField, string>;

const EMPTY: Values = { name: '', email: '', message: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Mirrors the server's Zod rules so most mistakes are caught before sending. */
function validate(v: Values): FieldErrors {
  const e: FieldErrors = {};
  if (v.name.trim().length < 2) e.name = 'Enter at least 2 characters.';
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters so I know how to help.';
  else if (v.message.length > 2000) e.message = 'Keep your message under 2,000 characters.';
  return e;
}

interface FieldProps {
  id: string;
  name: ContactField;
  label: string;
  value: string;
  error?: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onBlur: () => void;
  type?: 'text' | 'email';
  autoComplete?: string;
  multiline?: boolean;
}

function Field({ id, name, label, value, error, onChange, onBlur, type = 'text', autoComplete, multiline }: FieldProps) {
  const fieldId = `${id}-${name}`;
  const errId = `${fieldId}-error`;
  const base = `peer w-full rounded-2xl border bg-raised px-4 pt-6 pb-2.5 text-[1.0625rem] text-fg outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-transparent focus:border-accent focus:ring-4 focus:ring-accent/15 ${
    error ? 'border-rose-500 dark:border-rose-400' : 'border-line'
  }`;
  const common = {
    id: fieldId,
    name,
    value,
    onChange,
    onBlur,
    placeholder: label,
    required: true,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errId : undefined,
  } as const;

  return (
    <div>
      <div className="relative">
        {multiline ? (
          <textarea {...common} rows={6} maxLength={2000} className={`${base} min-h-40 resize-y`} />
        ) : (
          <input {...common} type={type} autoComplete={autoComplete} className={`${base} h-16`} />
        )}
        <label
          htmlFor={fieldId}
          className="pointer-events-none absolute top-2 left-4 text-xs font-medium text-muted transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-[1.0625rem] peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent"
        >
          {label}
        </label>
      </div>
      {error ? (
        <p id={errId} className="mt-1.5 pl-1 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Contact() {
  const id = useId();
  const toast = useToast();
  const [values, setValues] = useState<Values>(EMPTY);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [sending, setSending] = useState(false);

  const visibleSocials = socials.filter((s) => s.href);
  const [copied, setCopied] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const localTime = now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

  const copy = async (kind: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied((c) => (c === kind ? null : c)), 1800);
    } catch {
      toast.show({ kind: 'error', title: "Couldn't copy", description: text });
    }
  };

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as ContactField;
    const next = { ...values, [name]: e.target.value };
    setValues(next);
    if (touched[name]) setErrors((prev) => ({ ...prev, [name]: validate(next)[name] }));
  };

  const onBlur = (name: ContactField) => () => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validate(values)[name] }));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, message: true });
    const firstBad = (['name', 'email', 'message'] as const).find((k) => found[k]);
    if (firstBad) {
      document.getElementById(`${id}-${firstBad}`)?.focus();
      return;
    }

    setSending(true);
    try {
      await sendContact({ ...values, company: honeypot });
      setValues(EMPTY);
      setTouched({});
      toast.show({ kind: 'success', title: 'Message sent', description: "Thanks — I'll reply within two working days." });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        toast.show({ kind: 'error', title: "Message didn't send", description: err.message });
      } else {
        toast.show({ kind: 'error', title: "Message didn't send", description: `Try again, or email ${profile.email}.` });
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative py-20 md:py-32">
      <DoodleLayer
        items={[
          { kind: 'heart', className: 'top-8 left-[6%] w-9', color: '#e0579f' },
          { kind: 'squiggle', className: 'top-10 right-[10%] w-28 hidden md:block', color: 'var(--accent)', delay: 1 },
          { kind: 'sparkle', className: 'bottom-8 right-[5%] w-8', color: '#f0a23b', delay: 2 },
        ]}
      />
      <div className="container-page">
        <div className="contact-glow relative overflow-hidden rounded-[2.25rem] bg-ink text-white dark:bg-raised">
          <div className="relative grid grid-cols-[minmax(0,1fr)] gap-12 p-7 sm:p-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 lg:p-16">
            <div aria-hidden className="pointer-events-none absolute -top-32 -left-24 size-96 rounded-full bg-violet/40 blur-[90px]" />
            <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-40 size-96 rounded-full bg-marigold/25 blur-[90px]" />

            <Reveal className="relative">
              <p className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1 pr-3.5 pl-2.5 text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">
                <span aria-hidden className="eyebrow-dot size-1.5 rounded-full bg-accent" />
                07 · Contact
              </p>
              <h2 id="contact-title" className="text-h2 font-bold">
                Have a project, role or question? Let&apos;s talk.
              </h2>
              <p className="mt-5 max-w-md text-lg text-white/75">
                I&apos;m looking for internships and junior UI/UX roles, and I&apos;m always happy to talk about design. I reply within two working days.
              </p>

              <div className="mt-7 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-white/85">
                  <span className="relative flex size-2">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                  </span>
                  Available for work
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-white/85">
                  India · {localTime} IST
                </span>
              </div>

              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                download="Sabreen-Banu-Resume.pdf"
                className="btn mt-6 border border-white/20 bg-white/10 text-white hover:border-white/40 hover:bg-white/15"
              >
                <FileDown className="size-4" aria-hidden />
                Download resume (PDF)
              </a>

              <ul className="mt-8 flex flex-col gap-3" aria-label="Other ways to reach me">
                {visibleSocials.map((s) => {
                  const local = s.kind === 'email' || s.kind === 'phone';
                  const value = s.kind === 'email' ? profile.email : s.kind === 'phone' ? profile.phone : s.label;
                  return (
                    <li key={s.kind} className="group relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 pr-3 transition-[border-color,background-color,box-shadow] duration-300 hover:border-white/30 hover:bg-white/[0.08] hover:shadow-[0_0_40px_-10px_rgb(169_156_255/0.7)]">
                      <a
                        href={s.href}
                        target={local ? undefined : '_blank'}
                        rel={local ? undefined : 'noreferrer'}
                        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl text-white/90 outline-offset-4 after:absolute after:inset-0 after:rounded-2xl hover:text-white"
                      >
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent/80 to-[#e0579f]/80 text-white shadow-[0_8px_24px_-8px] shadow-accent transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6">
                          <SocialIcon kind={s.kind} className="size-[1.125rem]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold tracking-wide text-white/55 uppercase">{s.label}</span>
                          <span className="block font-medium [overflow-wrap:anywhere]">{value}</span>
                        </span>
                        {!local ? <span className="sr-only">(opens in a new tab)</span> : null}
                      </a>
                      {local ? (
                        <button
                          type="button"
                          onClick={() => void copy(s.kind, value)}
                          className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                          aria-label={`Copy ${s.label.toLowerCase()}`}
                        >
                          {copied === s.kind ? <Check className="size-4 text-emerald-400" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <p aria-live="polite" className="sr-only">
                {copied ? `${copied === 'email' ? 'Email' : 'Phone number'} copied` : ''}
              </p>
            </Reveal>

            <Reveal delay={0.1} className="relative">
              <form noValidate onSubmit={onSubmit} aria-describedby={`${id}-note`} className="space-y-4 rounded-[1.75rem] bg-bg p-5 text-fg shadow-lift sm:p-7">
                <Field id={id} name="name" label="Your name" value={values.name} error={errors.name} onChange={onChange} onBlur={onBlur('name')} autoComplete="name" />
                <Field id={id} name="email" label="Email address" type="email" value={values.email} error={errors.email} onChange={onChange} onBlur={onBlur('email')} autoComplete="email" />
                <Field id={id} name="message" label="What would you like to talk about?" multiline value={values.message} error={errors.message} onChange={onChange} onBlur={onBlur('message')} />

                {/* Honeypot — hidden from people and assistive tech */}
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label htmlFor={`${id}-company`}>Company</label>
                  <input id={`${id}-company`} name="company" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
                </div>

                <div className="flex flex-col-reverse items-start gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p id={`${id}-note`} className="text-sm text-muted">
                    All fields are required.
                  </p>
                  <button type="submit" disabled={sending} className="btn btn-glow w-full bg-fg text-bg sm:w-auto" aria-busy={sending}>
                    {sending ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                    {sending ? 'Sending…' : 'Send message'}
                  </button>
                </div>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
