// Prepares client/dist for Vercel, which hosts the site as static files plus one
// function (api/contact.ts). Run after the client build:
//   1. copies each case-study deck (its index.html and only the files it uses) to
//      dist/case-studies/<id>/, under the exact names the deck asks for, because
//      Vercel's file names are case-sensitive and a few decks differ in letter case;
//   2. writes the project list to dist/data/projects.json (served as /api/projects).
// The original Projects folders are only read, never changed.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectsDir = path.join(root, 'Projects');
const dist = path.join(root, 'client', 'dist');

/** Same decks as server/src/routes/caseStudies.ts. */
const DECKS = {
  // Volt is a single self-contained page (fonts from Google, no image files).
  volt: { dir: 'Noob VS Pro/Volt case study', allow: ['assets/'] },
  hando: { dir: 'hando portfolio', allow: ['assets/'] },
  medely: { dir: 'Medely portfolio', allow: ['assets/'] },
  noctra: { dir: 'Noctra portfolio', allow: ['assets/'] },
  owlbee: { dir: 'Owlbee/OwlBee-Portfolio', allow: ['assets/'] },
  finvora: { dir: 'Brand collateral/Portfolio', allow: ['img/'] },
  'grab-and-go': { dir: 'Package design ft McDonalds/Case study', allow: ['assets/', 'fonts/'] },
};

/** Paths a deck asks for that don't exist, mapped to the file that does. */
const ALIASES = { medely: { 'assets/screens/profile.webp': 'assets/Setting.png' } };

const EXT = 'png|jpe?g|webp|svg|gif|avif|mp4|webm|woff2?|ttf|css|js';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every file a deck's index.html refers to inside its allowed folders. */
function referencedFiles(html, allow) {
  const A = allow.map(esc).join('|');
  const refs = new Set();
  const quoted = new RegExp(`["'\`]((?:${A})[^"'\`\\n]+?\\.(?:${EXT}))(?:[?#][^"'\`]*)?["'\`]`, 'gi');
  const cssUrl = new RegExp(`url\\(\\s*((?:${A})[^)"'\\n]+?\\.(?:${EXT}))\\s*\\)`, 'gi');
  for (const m of html.matchAll(quoted)) refs.add(m[1]);
  for (const m of html.matchAll(cssUrl)) refs.add(m[1]);
  for (const m of html.matchAll(/srcset=["']([^"']+)["']/gi)) {
    for (const part of m[1].split(',')) {
      const p = part.trim().split(/\s+/)[0];
      if (allow.some((a) => p.startsWith(a))) refs.add(p);
    }
  }
  // Galleries that build paths in code list bare file names, e.g. ["Student login.png", "…"].
  const listed = [...html.matchAll(/\["([^"\n]+\.(?:png|jpe?g|webp))"/gi)].map((m) => m[1]);
  return { refs: [...refs].map((r) => { try { return decodeURIComponent(r); } catch { return r; } }), listed };
}

/** Finds a file case-insensitively, one segment at a time. */
function resolveCaseInsensitive(base, rel) {
  let current = base;
  for (const segment of rel.split('/')) {
    if (!segment || segment === '.' || segment === '..') return null;
    if (!existsSync(current) || !statSync(current).isDirectory()) return null;
    const entries = readdirSync(current);
    const match = entries.find((e) => e === segment) ?? entries.find((e) => e.toLowerCase() === segment.toLowerCase());
    if (!match) return null;
    current = path.join(current, match);
  }
  return current;
}

/** All files under a folder, as paths relative to base with forward slashes. */
function walk(base, rel) {
  const dir = path.join(base, rel);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const r = `${rel}${name}`;
    return statSync(path.join(base, r)).isDirectory() ? walk(base, `${r}/`) : [r];
  });
}

let totalBytes = 0;
let problems = 0;

for (const [id, deck] of Object.entries(DECKS)) {
  const src = path.join(projectsDir, deck.dir);
  const out = path.join(dist, 'case-studies', id);
  const html = readFileSync(path.join(src, 'index.html'), 'utf8');
  mkdirSync(out, { recursive: true });
  writeFileSync(path.join(out, 'index.html'), html);
  totalBytes += Buffer.byteLength(html);

  const { refs, listed } = referencedFiles(html, deck.allow);
  const wanted = new Set(refs);
  if (listed.length) {
    // Match bare gallery names against every file in the allowed folders.
    const all = deck.allow.flatMap((a) => walk(src, a));
    for (const name of listed) {
      const hit = all.find((f) => path.posix.basename(f).toLowerCase() === name.toLowerCase());
      if (hit) wanted.add(path.posix.join(path.posix.dirname(hit), name));
    }
  }

  let count = 0;
  for (const rel of wanted) {
    if (!deck.allow.some((a) => rel.startsWith(a)) || rel.includes('..')) continue;
    const from = resolveCaseInsensitive(src, ALIASES[id]?.[rel] ?? rel);
    if (!from) {
      console.warn(`  ! ${id}: ${rel} is referenced but not found`);
      problems++;
      continue;
    }
    const to = path.join(out, rel);
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
    totalBytes += statSync(to).size;
    count++;
  }
  console.log(`  ${id}: index.html + ${count} files`);
}

// The project list, in the same shape as the Express API ({ projects: [...] }).
const projects = JSON.parse(readFileSync(path.join(root, 'server', 'data', 'projects.json'), 'utf8'));
if (!Array.isArray(projects) || projects.some((p) => !p.id || !p.title || !p.links?.caseStudy)) {
  throw new Error('server/data/projects.json does not look like a list of projects');
}
mkdirSync(path.join(dist, 'data'), { recursive: true });
writeFileSync(path.join(dist, 'data', 'projects.json'), JSON.stringify({ projects }));
writeFileSync(path.join(dist, 'data', 'health.json'), JSON.stringify({ status: 'ok' }));

console.log(`Case studies ready: ${(totalBytes / 2 ** 20).toFixed(1)} MB${problems ? `, ${problems} missing file(s)` : ''}.`);
