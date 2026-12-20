import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { Router, type Request, type Response, type NextFunction } from 'express';
import { env } from '../lib/env.js';
import { CASE_STUDIES_DIR } from '../lib/paths.js';

/**
 * Serves the original HTML case-study decks from /Projects so the site can show them
 * live inside its project viewer. Only each deck's index.html and the folders it loads
 * from are exposed — build files, scripts and package files in those folders stay private.
 */

interface Deck {
  /** Folder inside /Projects that holds the deck's index.html. */
  dir: string;
  /** Sub-folders the deck loads images, video and fonts from. */
  allow: string[];
}

/** Project id → where its deck lives. */
const DECKS: Record<string, Deck> = {
  // Volt is a single self-contained page (fonts from Google, no image files).
  volt: { dir: 'Noob VS Pro/Volt case study', allow: ['assets/'] },
  hando: { dir: 'hando portfolio', allow: ['assets/'] },
  medely: { dir: 'Medely portfolio', allow: ['assets/'] },
  noctra: { dir: 'Noctra portfolio', allow: ['assets/'] },
  owlbee: { dir: 'Owlbee/OwlBee-Portfolio', allow: ['assets/'] },
  finvora: { dir: 'Brand collateral/Portfolio', allow: ['img/'] },
  'grab-and-go': { dir: 'Package design ft McDonalds/Case study', allow: ['assets/', 'fonts/'] },
};

/**
 * Paths a deck asks for that don't exist on disk, mapped to the file that does.
 * The originals are left untouched; this just fills the gaps when they're served.
 */
const ALIASES: Record<string, Record<string, string>> = {
  medely: { 'assets/screens/profile.webp': 'assets/Setting.png' },
};

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

/** Who may embed the decks in a frame: this server and the site's own origin(s). */
const frameAncestors = ["'self'", ...env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)].join(' ');

/**
 * The decks are self-contained pages with inline scripts and Google Fonts, so they
 * need a looser policy than the API. They still can't be framed by other sites.
 */
const DECK_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  `frame-ancestors ${frameAncestors}`,
].join('; ');

/** Finds a file case-insensitively, one segment at a time (Windows is forgiving, Linux hosts are not). */
async function resolveCaseInsensitive(root: string, rel: string): Promise<string | null> {
  let current = root;
  for (const segment of rel.split('/')) {
    if (!segment || segment === '.' || segment === '..') return null;
    let entries: string[];
    try {
      entries = await readdir(current);
    } catch {
      return null;
    }
    const match = entries.find((e) => e === segment) ?? entries.find((e) => e.toLowerCase() === segment.toLowerCase());
    if (!match) return null;
    current = path.join(current, match);
  }
  return current;
}

export const caseStudiesRouter = Router();

// /case-studies/hando → /case-studies/hando/ so the deck's relative asset paths resolve.
caseStudiesRouter.get('/:id', (req, res, next) => {
  // Non-strict routing also sends "/hando/" here; only redirect the slash-less form.
  if (!DECKS[req.params.id] || req.path.endsWith('/')) return next();
  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  res.redirect(301, `${req.baseUrl}/${req.params.id}/${qs}`);
});

caseStudiesRouter.get('/:id/{*rest}', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const deck = DECKS[id];
    if (!deck) {
      res.status(404).type('text').send('Case study not found.');
      return;
    }

    const restParam = (req.params as Record<string, unknown>).rest;
    const raw = Array.isArray(restParam) ? restParam.join('/') : typeof restParam === 'string' ? restParam : '';
    let rel = raw === '' ? 'index.html' : raw;
    rel = ALIASES[id]?.[rel] ?? rel;

    // Allow-list: the deck itself and the folders it loads from.
    if (rel !== 'index.html' && !deck.allow.some((dir) => rel.startsWith(dir))) {
      res.status(404).type('text').send('Not found.');
      return;
    }

    const root = path.join(CASE_STUDIES_DIR, ...deck.dir.split('/'));
    const file = await resolveCaseInsensitive(root, rel);
    const ext = file ? path.extname(file).toLowerCase() : '';
    if (!file || !MIME[ext] || !file.startsWith(root + path.sep)) {
      res.status(404).type('text').send('Not found.');
      return;
    }
    const info = await stat(file);
    if (!info.isFile()) {
      res.status(404).type('text').send('Not found.');
      return;
    }

    res.setHeader('Content-Type', MIME[ext]);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (ext === '.html') {
      res.setHeader('Content-Security-Policy', DECK_CSP);
      res.setHeader('Cache-Control', 'no-cache');
      res.removeHeader('X-Frame-Options');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
    res.sendFile(file, { dotfiles: 'deny' });
  } catch (err) {
    next(err);
  }
});
