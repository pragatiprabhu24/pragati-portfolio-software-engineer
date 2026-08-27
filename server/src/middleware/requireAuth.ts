import type { RequestHandler } from 'express';
import { verifyAdminToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: { sub: number; email: string };
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.admin_token;
  if (!token) {
    next(new AppError(401, 'Unauthorized'));
    return;
  }
  try {
    req.admin = verifyAdminToken(token);
    next();
  } catch {
    next(new AppError(401, 'Unauthorized'));
  }
};
