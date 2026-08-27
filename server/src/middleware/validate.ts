import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';
import { AppError } from '../utils/AppError.js';

export function validate(schema: ZodSchema): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(
        new AppError(
          400,
          result.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; '),
        ),
      );
      return;
    }
    req.body = result.data;
    next();
  };
}
