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

  router.use('/social-links', createSocialLinksRouter(db));
  router.use('/admin/social-links', createSocialLinksRouter(db));

  router.use('/experiences', createExperiencesRouter(db));
  router.use('/admin/experiences', createExperiencesRouter(db));

  router.use('/skills', createSkillsRouter(db));
  router.use('/admin/skills', createSkillsRouter(db));

  router.use('/education', createEducationRouter(db));
  router.use('/admin/education', createEducationRouter(db));

  router.use('/projects', createProjectsRouter(db));
  router.use('/admin/projects', createProjectsRouter(db));

  router.use('/profile', createProfileRouter(db));
  router.use('/admin/profile', createProfileRouter(db));

  router.use('/settings', createSettingsRouter(db));
  router.use('/admin/settings', createSettingsRouter(db));

  router.use('/', createContactRouter(db));

  router.use('/admin/uploads', createUploadsRouter(env.UPLOAD_DIR));

  return router;
}
