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
  technologies: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

const JSON_ARRAY_FIELDS = ['technologies', 'highlights'] as const;

export interface ExperiencesRouterOptions {
  readOnly?: boolean;
  requireAuthOnRead?: boolean;
}

export function createExperiencesRouter(db: Database, options: ExperiencesRouterOptions = {}) {
  return createCrudRouter({
    db,
    table: experiences,
    createSchema,
    updateSchema,
    jsonArrayFields: JSON_ARRAY_FIELDS,
    ...options,
  });
}
