import { Router } from 'express';
import type { Database } from '../db/client.js';
import { createAuthRouter } from './auth.routes.js';

export function createApiRouter(db: Database) {
  const router = Router();

  router.get('/health', (_req, res) => res.json({ status: 'ok' }));
  router.use('/admin', createAuthRouter(db));

  return router;
}
