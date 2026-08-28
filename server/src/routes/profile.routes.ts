import { Router } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { profile } from '../db/schema.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { withUpdatedAt } from '../utils/withUpdatedAt.js';
import type { Database } from '../db/client.js';

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  intro: z.string().min(1).optional(),
  aboutText: z.string().min(1).optional(),
  profileImageUrl: z.string().url().nullable().optional(),
  resumeUrl: z.string().url().nullable().optional(),
});

export interface ProfileRouterOptions {
  readOnly?: boolean;
  requireAuthOnRead?: boolean;
}

export function createProfileRouter(db: Database, options: ProfileRouterOptions = {}) {
  const { readOnly = false, requireAuthOnRead = false } = options;
  const router = Router();
  const getHandlers = requireAuthOnRead ? [requireAuth] : [];

  router.get(
    '/',
    ...getHandlers,
    asyncHandler(async (_req, res) => {
      const [row] = await db.select().from(profile).limit(1);
      if (!row) throw new AppError(404, 'Profile not set');
      res.json(row);
    }),
  );

  if (readOnly) {
    return router;
  }

  router.put(
    '/',
    requireAuth,
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const [existing] = await db.select().from(profile).limit(1);
      if (!existing) throw new AppError(404, 'Profile not set');
      const [row] = await db
        .update(profile)
        .set(withUpdatedAt(req.body as Record<string, unknown>))
        .where(eq(profile.id, existing.id))
        .returning();
      res.json(row);
    }),
  );

  return router;
}
