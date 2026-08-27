import type { Request, Response } from 'express';
import type { Database } from '../db/client.js';
import { login } from '../services/auth.service.js';

const COOKIE_NAME = 'admin_token';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function createAuthController(db: Database) {
  return {
    async login(req: Request, res: Response) {
      const { email, password } = req.body as { email: string; password: string };
      const result = await login(db, email, password);
      res.cookie(COOKIE_NAME, result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: COOKIE_MAX_AGE_MS,
      });
      res.json({ email: result.email });
    },

    logout(_req: Request, res: Response) {
      res.clearCookie(COOKIE_NAME);
      res.status(204).send();
    },

    me(req: Request, res: Response) {
      res.json({ email: req.admin?.email });
    },
  };
}
