import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { deliverContact } from '../lib/mailer.js';
import { ContactSchema } from '../lib/schemas.js';

export const contactRouter = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many messages from this connection. Try again in 15 minutes.' },
});

contactRouter.post('/', contactLimiter, async (req, res, next) => {
  const result = ContactSchema.safeParse(req.body);
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    res.status(400).json({ error: 'Some fields need attention.', fieldErrors });
    return;
  }
  // Bots fill the hidden honeypot field; pretend success so they move on.
  if (result.data.company) {
    res.status(200).json({ ok: true });
    return;
  }
  try {
    await deliverContact(result.data);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});
