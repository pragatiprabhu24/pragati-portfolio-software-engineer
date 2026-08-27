import { Router } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { siteSettings } from '../db/schema.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { meetsContrastMinimum } from '../utils/contrast.js';
import type { Database } from '../db/client.js';

const FONT_OPTIONS = ['sora', 'space-grotesk', 'clash-display', 'inter', 'ibm-plex-sans', 'jetbrains-mono'] as const;

const updateSchema = z.object({
  heroHeadline: z.string().min(1).optional(),
  heroSubtext: z.string().min(1).optional(),
  themeMode: z.enum(['dark', 'light']).optional(),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  fontHeading: z.enum(FONT_OPTIONS).optional(),
  fontBody: z.enum(FONT_OPTIONS).optional(),
  seoTitle: z.string().min(1).optional(),
  seoDescription: z.string().min(1).optional(),
  ogImageUrl: z.string().url().nullable().optional(),
});

export function createSettingsRouter(db: Database) {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const [row] = await db.select().from(siteSettings).limit(1);
      if (!row) throw new AppError(404, 'Settings not set');
      res.json(row);
    }),
  );

  router.put(
    '/',
    requireAuth,
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const [existing] = await db.select().from(siteSettings).limit(1);
      if (!existing) throw new AppError(404, 'Settings not set');

      const themeMode = req.body.themeMode ?? existing.themeMode;
      const accentColor = req.body.accentColor ?? existing.accentColor;
      const background = themeMode === 'dark' ? '#0B0B0E' : '#F2F1ED';
      if (!meetsContrastMinimum(accentColor, background)) {
        throw new AppError(400, 'Accent color does not have enough contrast against the selected theme background');
      }

      const [row] = await db.update(siteSettings).set(req.body).where(eq(siteSettings.id, existing.id)).returning();
      res.json(row);
    }),
  );

  return router;
}
