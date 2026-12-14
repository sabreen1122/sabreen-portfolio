import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** server/data, resolved the same way from src/ (tsx) and dist/ (node). */
export const DATA_DIR = path.resolve(here, '..', '..', 'data');
export const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
export const MESSAGES_FILE = path.join(DATA_DIR, 'messages.json');

/**
 * The original case-study folders (Projects/ at the repo root). Set CASE_STUDIES_DIR
 * when deploying the server on its own with the decks somewhere else.
 */
export const CASE_STUDIES_DIR = process.env.CASE_STUDIES_DIR
  ? path.resolve(process.env.CASE_STUDIES_DIR)
  : path.resolve(here, '..', '..', '..', 'Projects');

/**
 * The built website (client/dist). When it exists, the server also serves the site,
 * so the whole portfolio can run as one service. Set CLIENT_DIST to point elsewhere.
 */
export const CLIENT_DIST = process.env.CLIENT_DIST
  ? path.resolve(process.env.CLIENT_DIST)
  : path.resolve(here, '..', '..', '..', 'client', 'dist');
