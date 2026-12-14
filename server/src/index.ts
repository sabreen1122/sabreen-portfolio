import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './lib/env.js';
import { caseStudiesRouter } from './routes/caseStudies.js';
import { contactRouter } from './routes/contact.js';
import { projectsRouter } from './routes/projects.js';
import { serveSite } from './lib/site.js';

const app = express();

app.set('trust proxy', 1);
// The site and the case-study decks set their own Content Security Policy below.
app.use(helmet({ contentSecurityPolicy: false }));
app.use('/api', helmet.contentSecurityPolicy({ directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } }));
app.use(cors({ origin: env.CLIENT_ORIGIN.split(',').map((o) => o.trim()) }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: Math.round(process.uptime()), timestamp: new Date().toISOString() });
});

app.use('/case-studies', caseStudiesRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/contact', contactRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

const servingSite = serveSite(app);

const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server. Try again, or email me directly.' });
};
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(
    servingSite
      ? `Portfolio ready on http://localhost:${env.PORT} (site + API, contact mode: ${env.CONTACT_MODE})`
      : `API ready on http://localhost:${env.PORT} (contact mode: ${env.CONTACT_MODE}; build the client to serve the site too)`,
  );
  if (process.env.NODE_ENV === 'production' && env.CONTACT_MODE === 'file') {
    console.warn(
      'WARNING: CONTACT_MODE=file in production. Most hosts wipe their disk on redeploy, so contact messages can be lost. Set CONTACT_MODE=resend with RESEND_API_KEY (or CONTACT_MODE=email with SMTP_*).',
    );
  }
});
