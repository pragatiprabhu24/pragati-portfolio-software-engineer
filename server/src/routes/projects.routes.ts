import { Router } from 'express';
import { eq, asc } from 'drizzle-orm';
import { z } from 'zod';
import { projects } from '../db/schema.js';
import { slugify } from '../utils/slug.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeJsonArrayFields, deserializeJsonArrayFields } from '../utils/jsonArrayFields.js';
import { withUpdatedAt } from '../utils/withUpdatedAt.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  detailedDescription: z.string().min(1),
  technologies: z.array(z.string()).default([]),
  category: z.string().min(1),
  images: z.array(z.string()).default([]),
  githubUrl: z.string().url().nullable().default(null),
  liveUrl: z.string().url().nullable().default(null),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

const JSON_ARRAY_FIELDS = ['technologies', 'images'] as const;

// Postgres SQLSTATE for unique_violation (same code from Neon and PGlite).
const PG_UNIQUE_VIOLATION = '23505';

function isUniqueSlugViolation(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === PG_UNIQUE_VIOLATION
  );
}

export interface ProjectsRouterOptions {
  readOnly?: boolean;
  requireAuthOnRead?: boolean;
}

export function createProjectsRouter(db: Database, options: ProjectsRouterOptions = {}) {
  const { readOnly = false, requireAuthOnRead = false } = options;
  const router = Router();
  const getHandlers = requireAuthOnRead ? [requireAuth] : [];

  router.get(
    '/',
    ...getHandlers,
    asyncHandler(async (_req, res) => {
      const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
      res.json(rows.map((row) => deserializeJsonArrayFields(row as Record<string, unknown>, JSON_ARRAY_FIELDS)));
    }),
  );

  router.get(
    '/:slug',
    ...getHandlers,
    asyncHandler(async (req, res) => {
      const slug = req.params.slug ?? '';
      const [row] = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
      if (!row) throw new AppError(404, 'Project not found');
      res.json(deserializeJsonArrayFields(row as Record<string, unknown>, JSON_ARRAY_FIELDS));
    }),
  );

  if (readOnly) {
    return router;
  }

  router.post(
    '/',
    requireAuth,
    validate(createSchema),
    asyncHandler(async (req, res) => {
      const values = serializeJsonArrayFields(req.body as Record<string, unknown>, JSON_ARRAY_FIELDS);
      const insertValues = {
        ...values,
        slug: slugify(req.body.name as string),
      } as typeof projects.$inferInsert;
      let row;
      try {
        [row] = await db.insert(projects).values(insertValues).returning();
      } catch (err) {
        if (isUniqueSlugViolation(err)) {
          throw new AppError(409, 'A project with that name already exists');
        }
        throw err;
      }
      res.status(201).json(deserializeJsonArrayFields(row as Record<string, unknown>, JSON_ARRAY_FIELDS));
    }),
  );

  router.put(
    '/:id',
    requireAuth,
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const update = withUpdatedAt(serializeJsonArrayFields(req.body as Record<string, unknown>, JSON_ARRAY_FIELDS));
      if (typeof update.name === 'string') {
        update.slug = slugify(update.name);
      }
      let row;
      try {
        [row] = await db.update(projects).set(update).where(eq(projects.id, id)).returning();
      } catch (err) {
        if (isUniqueSlugViolation(err)) {
          throw new AppError(409, 'A project with that name already exists');
        }
        throw err;
      }
      if (!row) throw new AppError(404, 'Not found');
      res.json(deserializeJsonArrayFields(row as Record<string, unknown>, JSON_ARRAY_FIELDS));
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
