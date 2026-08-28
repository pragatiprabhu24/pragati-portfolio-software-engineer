import { Router } from 'express';
import type { Database } from '../db/client.js';
import { createAuthRouter } from './auth.routes.js';
import { createSocialLinksRouter } from './socialLinks.routes.js';
import { createExperiencesRouter } from './experiences.routes.js';
import { createSkillsRouter } from './skills.routes.js';
import { createEducationRouter } from './education.routes.js';
import { createProjectsRouter } from './projects.routes.js';
import { createProfileRouter } from './profile.routes.js';
import { createSettingsRouter } from './settings.routes.js';
import { createContactRouter } from './contact.routes.js';
import { createUploadsRouter } from './uploads.routes.js';
import { env } from '../config/env.js';

export function createApiRouter(db: Database) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ status: 'ok' }));
  router.use('/admin', createAuthRouter(db));

  // Each resource is mounted twice: a read-only, unauthenticated router at
  // the public prefix (no write routes exist on this instance at all), and
  // the full CRUD router at the admin prefix, with GET also requiring auth
  // there so every method under /api/admin/* is uniformly authenticated.
  router.use('/social-links', createSocialLinksRouter(db, { readOnly: true }));
  router.use('/admin/social-links', createSocialLinksRouter(db, { requireAuthOnRead: true }));

  router.use('/experiences', createExperiencesRouter(db, { readOnly: true }));
  router.use('/admin/experiences', createExperiencesRouter(db, { requireAuthOnRead: true }));

  router.use('/skills', createSkillsRouter(db, { readOnly: true }));
  router.use('/admin/skills', createSkillsRouter(db, { requireAuthOnRead: true }));

  router.use('/education', createEducationRouter(db, { readOnly: true }));
  router.use('/admin/education', createEducationRouter(db, { requireAuthOnRead: true }));

  router.use('/projects', createProjectsRouter(db, { readOnly: true }));
  router.use('/admin/projects', createProjectsRouter(db, { requireAuthOnRead: true }));

  router.use('/profile', createProfileRouter(db, { readOnly: true }));
  router.use('/admin/profile', createProfileRouter(db, { requireAuthOnRead: true }));

  router.use('/settings', createSettingsRouter(db, { readOnly: true }));
  router.use('/admin/settings', createSettingsRouter(db, { requireAuthOnRead: true }));

  router.use('/', createContactRouter(db));

  router.use('/admin/uploads', createUploadsRouter(env.UPLOAD_DIR));

  return router;
}
