import { Router } from 'express';
import { z } from 'zod';
import { eq, desc } from 'drizzle-orm';
import rateLimit from 'express-rate-limit';
import { contactMessages } from '../db/schema.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import type { Database } from '../db/client.js';

const submitSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(1).max(5000),
  website: z.string().optional().default(''), // honeypot: any non-empty value is silently dropped in the handler below
});

const contactRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
});

export function createContactRouter(db: Database) {
  const router = Router();

  router.post(
    '/contact',
    contactRateLimiter,
    validate(submitSchema),
    asyncHandler(async (req, res) => {
      const { website, ...body } = req.body as z.infer<typeof submitSchema>;
      if (!website) {
        await db.insert(contactMessages).values(body);
      }
      // Always return success so bots gain no signal from the honeypot check.
      res.status(201).json({ ok: true });
    }),
  );

  router.get(
    '/admin/messages',
    requireAuth,
    asyncHandler(async (_req, res) => {
      const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
      res.json(rows);
    }),
  );

  router.patch(
    '/admin/messages/:id/read',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const [row] = await db.update(contactMessages).set({ isRead: true }).where(eq(contactMessages.id, id)).returning();
      if (!row) throw new AppError(404, 'Not found');
      res.json(row);
    }),
  );

  router.delete(
    '/admin/messages/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const deleted = await db.delete(contactMessages).where(eq(contactMessages.id, id)).returning();
      if (deleted.length === 0) throw new AppError(404, 'Not found');
      res.status(204).send();
    }),
  );

  return router;
}
