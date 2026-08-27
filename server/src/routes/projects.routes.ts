import { Router } from 'express';
import { eq, asc } from 'drizzle-orm';
import { z } from 'zod';
import { projects } from '../db/schema.js';
import { slugify } from '../utils/slug.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  detailedDescription: z.string().min(1),
  technologies: z.string().default('[]'),
  category: z.string().min(1),
  images: z.string().default('[]'),
  githubUrl: z.string().url().nullable().default(null),
  liveUrl: z.string().url().nullable().default(null),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createProjectsRouter(db: Database) {
  const router = Router();

  router.get(
    '/',
    asyncHandler(async (_req, res) => {
      const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
      res.json(rows);
    }),
  );

  router.get(
    '/:slug',
    asyncHandler(async (req, res) => {
      const slug = req.params.slug ?? '';
      const [row] = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
      if (!row) throw new AppError(404, 'Project not found');
      res.json(row);
    }),
  );

  router.post(
    '/',
    requireAuth,
    validate(createSchema),
    asyncHandler(async (req, res) => {
      const [row] = await db
        .insert(projects)
        .values({ ...req.body, slug: slugify(req.body.name as string) })
        .returning();
      res.status(201).json(row);
    }),
  );

  router.put(
    '/:id',
    requireAuth,
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const update = { ...req.body } as Record<string, unknown>;
      if (typeof update.name === 'string') {
        update.slug = slugify(update.name);
      }
      const [row] = await db.update(projects).set(update).where(eq(projects.id, id)).returning();
      if (!row) throw new AppError(404, 'Not found');
      res.json(row);
    }),
  );

  router.delete(
    '/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const deleted = await db.delete(projects).where(eq(projects.id, id)).returning();
      if (deleted.length === 0) throw new AppError(404, 'Not found');
      res.status(204).send();
    }),
  );

  return router;
}
