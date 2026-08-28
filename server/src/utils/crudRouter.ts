import { Router } from 'express';
import { eq, asc } from 'drizzle-orm';
import type { AnyColumn } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import type { ZodSchema } from 'zod';
import type { Database } from '../db/client.js';
import { AppError } from './AppError.js';
import { asyncHandler } from './asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { serializeJsonArrayFields, deserializeJsonArrayFields } from './jsonArrayFields.js';
import { withUpdatedAt } from './withUpdatedAt.js';

interface CrudOptions {
  db: Database;
  table: SQLiteTable & { id: AnyColumn; sortOrder?: AnyColumn };
  createSchema: ZodSchema;
  updateSchema: ZodSchema;
  /** Fields that are arrays of strings in the API but stored as JSON TEXT columns. */
  jsonArrayFields?: readonly string[];
  /**
   * When true, only the `GET /` route is registered (no POST/PUT/DELETE).
   * Intended for the router instance mounted at the public prefix.
   */
  readOnly?: boolean;
  /**
   * When true, `GET /` also requires auth. Intended for the router instance
   * mounted at the admin prefix, so `/api/admin/*` is uniformly authenticated.
   */
  requireAuthOnRead?: boolean;
}

export function createCrudRouter({
  db,
  table,
  createSchema,
  updateSchema,
  jsonArrayFields = [],
  readOnly = false,
  requireAuthOnRead = false,
}: CrudOptions) {
  const router = Router();

  const getHandlers = requireAuthOnRead ? [requireAuth] : [];

  router.get(
    '/',
    ...getHandlers,
    asyncHandler(async (_req, res) => {
      const orderColumn = table.sortOrder ?? table.id;
      const rows = await db.select().from(table).orderBy(asc(orderColumn));
      res.json(
        jsonArrayFields.length > 0
          ? rows.map((row) => deserializeJsonArrayFields(row as Record<string, unknown>, jsonArrayFields))
          : rows,
      );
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
      const values = serializeJsonArrayFields(req.body as Record<string, unknown>, jsonArrayFields);
      const [row] = await db.insert(table).values(values).returning();
      res.status(201).json(deserializeJsonArrayFields(row as Record<string, unknown>, jsonArrayFields));
    }),
  );

  router.put(
    '/:id',
    requireAuth,
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const values = withUpdatedAt(serializeJsonArrayFields(req.body as Record<string, unknown>, jsonArrayFields));
      const [row] = await db
        .update(table)
        .set(values)
        .where(eq(table.id, id))
        .returning();
      if (!row) throw new AppError(404, 'Not found');
      res.json(deserializeJsonArrayFields(row as Record<string, unknown>, jsonArrayFields));
    }),
  );

  router.delete(
    '/:id',
    requireAuth,
    asyncHandler(async (req, res) => {
      const id = Number(req.params.id);
      const deleted = await db.delete(table).where(eq(table.id, id)).returning();
      if (deleted.length === 0) throw new AppError(404, 'Not found');
      res.status(204).send();
    }),
  );

  return router;
}
