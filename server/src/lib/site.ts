import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { CLIENT_DIST } from './paths.js';

/**
 * Serves the built React site from client/dist (if it has been built), with a strict
 * Content Security Policy. The one inline script in index.html (it applies the saved
 * theme before first paint) is allowed by its hash, computed from the built file.
 * Returns false when there is no build, so the server runs as an API only.
 */
export function serveSite(app: Express): boolean {
  const indexFile = path.join(CLIENT_DIST, 'index.html');
  if (!existsSync(indexFile)) return false;

  const html = readFileSync(indexFile, 'utf8');
  const inlineHashes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => `'sha256-${createHash('sha256').update(m[1] ?? '').digest('base64')}'`,
  );

  const siteCsp = helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", ...inlineHashes],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'blob:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      frameSrc: ["'self'"],
      mediaSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      upgradeInsecureRequests: null,
    },
  });

  // Hashed build assets never change, so they can be cached for a year; everything else revalidates.
  app.use(
    siteCsp,
    express.static(CLIENT_DIST, {
      index: false,
      setHeaders(res, filePath) {
        res.setHeader('Cache-Control', filePath.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600');
      },
    }),
  );

  // Single-page app: any other GET that isn't the API or a case study gets index.html.
  app.get(/^(?!\/api\/|\/case-studies\/).*/, siteCsp, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.type('html').send(html);
  });
  return true;
}
