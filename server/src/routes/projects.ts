import { readFile } from 'node:fs/promises';
import { Router } from 'express';
import { z } from 'zod';
import { PROJECTS_FILE } from '../lib/paths.js';
import { ProjectSchema, type Project } from '../lib/schemas.js';

export const projectsRouter = Router();

async function loadProjects(): Promise<Project[]> {
  const raw: unknown = JSON.parse(await readFile(PROJECTS_FILE, 'utf8'));
  return z.array(ProjectSchema).parse(raw);
}

projectsRouter.get('/', async (_req, res, next) => {
  try {
    const projects = await loadProjects();
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/:id', async (req, res, next) => {
  try {
    const project = (await loadProjects()).find((p) => p.id === req.params.id);
    if (!project) {
      res.status(404).json({ error: `No project with id "${req.params.id}".` });
      return;
    }
    res.json({ project });
  } catch (err) {
    next(err);
  }
});
