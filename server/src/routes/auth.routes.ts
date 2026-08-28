import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import type { Database } from '../db/client.js';
import { createAuthController } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

export function createAuthRouter(db: Database) {
  const router = Router();
  const controller = createAuthController(db);

  router.post('/login', loginRateLimiter, validate(loginSchema), (req, res, next) => {
    controller.login(req, res).catch(next);
  });
  router.post('/logout', controller.logout);
  router.get('/me', requireAuth, controller.me);

  return router;
}
