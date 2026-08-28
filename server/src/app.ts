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

  // Render/Railway/Fly (all documented production hosts) terminate TLS at a
  // reverse proxy, so without this express-rate-limit would key every
  // visitor into the same bucket via the proxy's IP instead of per-visitor.
  if (env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json());
  app.use(cookieParser());
  app.use(
    '/uploads',
    express.static(path.resolve(env.UPLOAD_DIR), {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Disposition', 'inline');
      },
    }),
  );

  app.use('/api', createApiRouter(db));

  app.use((_req, _res, next) => next(new AppError(404, 'Not found')));
  app.use(errorHandler);

  return app;
}
