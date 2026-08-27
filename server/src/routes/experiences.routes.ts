import { z } from 'zod';
import { experiences } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  company: z.string().min(1),
  position: z.string().min(1),
  location: z.string().default(''),
  startDate: z.string().min(1),
  endDate: z.string().nullable().default(null),
  description: z.string().min(1),
  technologies: z.string().default('[]'),
  highlights: z.string().default('[]'),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createExperiencesRouter(db: Database) {
  return createCrudRouter({ db, table: experiences, createSchema, updateSchema });
}
