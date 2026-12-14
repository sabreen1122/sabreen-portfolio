import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, ChevronLeft, ChevronRight, ExternalLink, FileText, Maximize2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DoodleLayer, ScribbleUnderline } from '../components/Doodles';
import { Eyebrow } from '../components/SectionHeading';
import { certifications } from '../data/site';
import { useSpotlight } from '../hooks/useSpotlight';
import type { Certification } from '../types';

const ease = [0.22, 1, 0.36, 1] as const;
const TINTS = ['#6c4cf1', '#e0579f', '#f0a23b'];

const isPdf = (file: string) => /\.pdf$/i.test(file);

/** Rosette seal drawn in SVG; its outer ring slowly turns. */
function Seal({ color }: { color: string }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="absolute -top-5 -right-3 z-20 size-16 drop-shadow-[0_8px_16px_rgb(16_22_46/0.25)]">
      <svg viewBox="0 0 64 64" className="absolute inset-0">
        <path d="M22 44 L16 62 L24 58 L28 64 L32 46 Z" fill={color} opacity=".85" />
        <path d="M42 44 L48 62 L40 58 L36 64 L32 46 Z" fill={color} />
      </svg>
      <motion.svg viewBox="0 0 64 64" className="absolute inset-0" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}>
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={32 + 24 * Math.cos((i / 16) * Math.PI * 2)} cy={30 + 24 * Math.sin((i / 16) * Math.PI * 2)} r="5" fill={color} />
        ))}
        <circle cx="32" cy="30" r="24" fill={color} />
      </motion.svg>
      <div className="absolute top-[8px] left-1/2 grid size-10 -translate-x-1/2 place-items-center rounded-full border-2 border-white/70 text-white">
        <Award className="size-5" />
      </div>
    </div>
  );
}

/** Shown until a certificate file is added: a little doodled certificate. */
function Placeholder({ tint, file }: { tint: string; file: string }) {
  return (
    <div className="relative grid size-full place-items-center bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(16_22_46/0.03)_14px_15px)] p-5 dark:bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(255_255_255/0.04)_14px_15px)]">
      <svg viewBox="0 0 220 150" className="w-[78%] max-w-[16rem]" aria-hidden>
        <rect x="6" y="6" width="208" height="138" rx="10" fill="var(--bg-raised)" stroke={tint} strokeWidth="2.5" strokeDasharray="7 6" />
        <rect x="18" y="18" width="184" height="114" rx="6" fill="none" stroke={tint} strokeOpacity=".35" />
        <rect x="62" y="34" width="96" height="9" rx="4.5" fill={tint} opacity=".8" />
        <rect x="44" y="54" width="132" height="5" rx="2.5" fill="currentColor" opacity=".18" />
        <rect x="58" y="65" width="104" height="5" rx="2.5" fill="currentColor" opacity=".18" />
        <path d="M40 108 C 52 96, 60 116, 74 104 S 92 100, 98 106" stroke="currentColor" strokeOpacity=".45" strokeWidth="2" fill="none" strokeLinecap="round" />
        <line x1="36" y1="114" x2="102" y2="114" stroke="currentColor" strokeOpacity=".2" />
        <circle cx="164" cy="104" r="16" fill={tint} opacity=".2" />
        <circle cx="164" cy="104" r="10" fill={tint} opacity=".55" />
      </svg>
      <p className="absolute bottom-3 left-0 w-full text-center text-sm font-semibold text-muted">
        Certificate coming soon
        {import.meta.env.DEV ? <span className="block text-xs font-normal">Add {file.split('/').pop()} to client/public/certificates</span> : null}
      </p>
    </div>
  );
}

function CertCard({ cert, index, onOpen }: { cert: Certification; index: number; onOpen: () => void }) {
  const tint = TINTS[index % TINTS.length]!;
  const onMove = useSpotlight<HTMLElement>();
  const pdf = isPdf(cert.file);
  const [missing, setMissing] = useState(false);
  // PDFs can't report a load error like images do, so check the file is really a PDF.
  const [pdfOk, setPdfOk] = useState<boolean | null>(null);
  useEffect(() => {
    if (!pdf) return;
    const ctrl = new AbortController();
    fetch(cert.file, { method: 'HEAD', signal: ctrl.signal })
      .then((r) => setPdfOk(r.ok && (r.headers.get('content-type') ?? '').includes('pdf')))
      .catch(() => {
        if (!ctrl.signal.aborted) setPdfOk(false);
      });
    return () => ctrl.abort();
  }, [pdf, cert.file]);
  const hasFile = pdf ? pdfOk === true : !missing;

  return (
    <motion.article
      onPointerMove={onMove}
      whileHover={{ y: -8, rotate: index === 1 ? 0 : index === 0 ? -0.6 : 0.6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      style={{ ['--glow' as string]: tint }}
      className="spotlight group relative flex h-full flex-col rounded-[1.75rem] p-[2px] shadow-soft transition-shadow duration-500 hover:shadow-[0_30px_60px_-24px_var(--glow)]"
    >
      {/* Foil border */}
      <div aria-hidden className="absolute inset-0 rounded-[1.75rem]" style={{ background: `linear-gradient(140deg, ${tint}, #f0a23b 45%, #ffe7a8 55%, ${tint})` }} />
      <Seal color={tint} />

      <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(1.75rem-2px)] bg-raised">
        <button
          type="button"
          onClick={hasFile ? onOpen : undefined}
          disabled={!hasFile}
          className="relative block aspect-[4/3] w-full overflow-hidden bg-bg text-left text-fg disabled:cursor-default"
          aria-label={hasFile ? `Open certificate: ${cert.title}` : `${cert.title} (coming soon)`}
        >
          {hasFile && !pdf ? (
            <img
              src={cert.thumb ?? cert.file}
              alt={`${cert.title} certificate from ${cert.issuer}`}
              loading="lazy"
              decoding="async"
              onError={() => setMissing(true)}
              className="size-full object-contain p-3 transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-[1.04]"
            />
          ) : null}
          {hasFile && pdf ? (
            <div className="grid size-full place-items-center">
              <div className="flex flex-col items-center gap-3 text-muted">
                <FileText className="size-16" style={{ color: tint }} aria-hidden />
                <span className="text-sm font-semibold">PDF certificate</span>
              </div>
            </div>
          ) : null}
          {!hasFile ? <Placeholder tint={tint} file={cert.file} /> : null}
          {hasFile ? (
            <>
              <span aria-hidden className="card-shine absolute inset-0 z-[5]" />
              <span
                aria-hidden
                className="absolute right-3 bottom-3 z-10 inline-flex translate-y-2 items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100"
              >
                <Maximize2 className="size-3.5" /> {pdf ? 'Open PDF' : 'View'}
              </span>
            </>
          ) : null}
        </button>

        <div className="relative z-[2] flex flex-1 flex-col border-t border-line p-6">
          <p className="text-xs font-bold tracking-[0.12em] uppercase" style={{ color: tint }}>
            {cert.issuer}
          </p>
          <p className="mt-1 text-sm text-muted">{cert.date}</p>
          <h3 className="mt-2 font-display text-xl leading-snug font-bold">{cert.title}</h3>
          {cert.skills?.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {cert.skills.map((s) => (
                <li key={s} className="rounded-full border border-line bg-bg px-3 py-1 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          ) : null}
          {cert.url ? (
            <a href={cert.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold hover:underline" style={{ color: tint }}>
              Verify credential <ExternalLink className="size-3.5" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const cert = certifications[index]!;
  const closeRef = useRef<HTMLButtonElement>(null);
  const many = certifications.length > 1;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && many) onStep(1);
      if (e.key === 'ArrowLeft' && many) onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [onClose, onStep, many]);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${cert.title}, ${cert.issuer}`}
      className="fixed inset-0 z-[95] flex flex-col items-center justify-center bg-ink/80 p-4 backdrop-blur-md sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Close"
      >
        <X className="size-5" aria-hidden />
      </button>
      <AnimatePresence mode="wait">
        <motion.figure
          key={index}
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.35, ease }}
          className="flex max-h-full max-w-5xl flex-col items-center"
          onClick={(e) => e.stopPropagation()}
        >
          <img src={cert.file} alt={`${cert.title} certificate from ${cert.issuer}`} className="max-h-[75vh] w-auto rounded-2xl bg-white object-contain shadow-[0_40px_80px_-20px_rgb(0_0_0/0.6)]" />
          <figcaption className="mt-5 text-center text-white">
            <span className="block font-display text-xl font-bold">{cert.title}</span>
            <span className="text-white/70">
              {cert.issuer} · {cert.date}
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      {many ? (
        <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between">
          {[-1, 1].map((d) => (
            <button
              key={d}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStep(d);
              }}
              className="grid size-12 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              aria-label={d < 0 ? 'Previous certificate' : 'Next certificate'}
            >
              {d < 0 ? <ChevronLeft className="size-5" aria-hidden /> : <ChevronRight className="size-5" aria-hidden />}
            </button>
          ))}
        </div>
      ) : null}
    </motion.div>,
    document.body,
  );
}

export function Certifications() {
  const [open, setOpen] = useState<number | null>(null);

  const openCert = (i: number) => {
    const c = certifications[i]!;
    if (isPdf(c.file)) window.open(c.file, '_blank', 'noopener');
    else setOpen(i);
  };
  const close = useCallback(() => setOpen(null), []);
  // Step between image certificates only.
  const step = useCallback((d: number) => {
    setOpen((cur) => {
      if (cur === null) return cur;
      let n = cur;
      for (let k = 0; k < certifications.length; k++) {
        n = (n + d + certifications.length) % certifications.length;
        if (!isPdf(certifications[n]!.file)) return n;
      }
      return cur;
    });
  }, []);

  if (certifications.length === 0) return null;

  return (
    <section id="certifications" aria-labelledby="certs-title" className="relative overflow-x-clip py-20 md:py-32">
      <div aria-hidden className="aurora ambient top-10 right-[10%] size-[26rem] bg-[#ffd29a]" />
      <div aria-hidden className="aurora ambient bottom-0 left-[5%] size-[24rem] bg-[#c9c0ff]" style={{ animationDelay: '-5s' }} />
      <DoodleLayer
        items={[
          { kind: 'star', className: 'top-16 left-[7%] w-10', color: '#f0a23b' },
          { kind: 'loop', className: 'top-28 right-[6%] w-36 hidden md:block', color: 'var(--accent)', delay: 1 },
          { kind: 'sparkle', className: 'bottom-24 left-[4%] w-8', color: '#e0579f', delay: 2 },
          { kind: 'bulb', className: 'bottom-16 right-[8%] w-10 hidden sm:block', color: '#10b981', delay: 1.5 },
        ]}
      />

      <div className="relative container-page">
        <header className="mb-14 max-w-2xl">
          <Eyebrow>05 · Certifications</Eyebrow>
          <h2 id="certs-title" className="text-h2 font-bold">
            Certified &amp;{' '}
            <span className="relative inline-block">
              always learning
              <ScribbleUnderline />
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted">Courses and credentials that back up the work. Click a certificate to see it full-size.</p>
        </header>

        <ul className="grid gap-8 pt-4 md:grid-cols-3">
          {certifications.map((c, i) => (
            <motion.li
              key={`${c.file}-${i}`}
              initial={{ opacity: 0, y: 40, rotate: i === 0 ? -2 : i === 2 ? 2 : 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: false, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.7, ease, delay: i * 0.1 }}
            >
              <CertCard cert={c} index={i} onOpen={() => openCert(i)} />
            </motion.li>
          ))}
        </ul>
      </div>

      <AnimatePresence>{open !== null ? <Lightbox key="lb" index={open} onClose={close} onStep={step} /> : null}</AnimatePresence>
    </section>
  );
}
