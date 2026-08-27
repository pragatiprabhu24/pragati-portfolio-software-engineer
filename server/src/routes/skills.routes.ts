import { z } from 'zod';
import { skills } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  level: z.enum(['familiar', 'proficient', 'advanced']),
  icon: z.string().min(1),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export function createSkillsRouter(db: Database) {
  return createCrudRouter({ db, table: skills, createSchema, updateSchema });
}
