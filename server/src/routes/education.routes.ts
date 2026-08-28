import { z } from 'zod';
import { education } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string().default(''),
  endDate: z.string().nullable().default(null),
  description: z.string().default(''),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export interface EducationRouterOptions {
  readOnly?: boolean;
  requireAuthOnRead?: boolean;
}

export function createEducationRouter(db: Database, options: EducationRouterOptions = {}) {
  return createCrudRouter({ db, table: education, createSchema, updateSchema, ...options });
}
