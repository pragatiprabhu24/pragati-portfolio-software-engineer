import { Router } from 'express';
import { eq, asc } from 'drizzle-orm';
import type { AnyColumn } from 'drizzle-orm';
import type { SQLiteTable } from 'drizzle-orm/sqlite-core';
import type { ZodSchema } from 'zod';
import type { Database } from '../db/client.js';
import { AppError } from './AppError.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';

interface CrudOptions {
  db: Database;
  table: SQLiteTable & { id: AnyColumn; sortOrder?: AnyColumn };
  createSchema: ZodSchema;
  updateSchema: ZodSchema;
}

export function createCrudRouter({ db, table, createSchema, updateSchema }: CrudOptions) {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const orderColumn = table.sortOrder ?? table.id;
      const rows = await db.select().from(table).orderBy(asc(orderColumn));
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requireAuth, validate(createSchema), async (req, res, next) => {
    try {
      const [row] = await db.insert(table).values(req.body).returning();
      res.status(201).json(row);
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', requireAuth, validate(updateSchema), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const [row] = await db
        .update(table)
        .set(req.body)
        .where(eq(table.id, id))
        .returning();
      if (!row) throw new AppError(404, 'Not found');
      res.json(row);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', requireAuth, async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const deleted = await db.delete(table).where(eq(table.id, id)).returning();
      if (deleted.length === 0) throw new AppError(404, 'Not found');
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
