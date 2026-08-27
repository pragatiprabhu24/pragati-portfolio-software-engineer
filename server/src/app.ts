import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { AppError } from './utils/AppError.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createApiRouter } from './routes/index.js';
import { env } from './config/env.js';
import type { Database } from './db/client.js';

export function createApp(db: Database) {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use('/uploads', express.static(path.resolve(env.UPLOAD_DIR)));

  app.use('/api', createApiRouter(db));

  app.use((_req, _res, next) => next(new AppError(404, 'Not found')));
  app.use(errorHandler);

  return app;
}
