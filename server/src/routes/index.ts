import { Router } from 'express';
import type { Database } from '../db/client.js';
import { createAuthRouter } from './auth.routes.js';
import { createSocialLinksRouter } from './socialLinks.routes.js';
import { createExperiencesRouter } from './experiences.routes.js';
import { createSkillsRouter } from './skills.routes.js';
import { createEducationRouter } from './education.routes.js';
import { createProjectsRouter } from './projects.routes.js';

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

  return router;
}
