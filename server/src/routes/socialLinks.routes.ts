import { z } from 'zod';
import { socialLinks } from '../db/schema.js';
import { createCrudRouter } from '../utils/crudRouter.js';
import type { Database } from '../db/client.js';

const createSchema = z.object({
  platform: z.string().min(1),
  url: z.string().url(),
  sortOrder: z.number().int().default(0),
});
const updateSchema = createSchema.partial();

export interface SocialLinksRouterOptions {
  readOnly?: boolean;
  requireAuthOnRead?: boolean;
}

export function createSocialLinksRouter(db: Database, options: SocialLinksRouterOptions = {}) {
  return createCrudRouter({ db, table: socialLinks, createSchema, updateSchema, ...options });
}
