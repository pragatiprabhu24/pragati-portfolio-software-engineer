import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { adminUsers } from '../db/schema.js';
import { hashPassword } from '../utils/password.js';
import { createAuthRouter } from './auth.routes.js';
import { errorHandler } from '../middleware/errorHandler.js';
import type { Database } from '../db/client.js';

describe('auth routes', () => {
  let app: express.Express;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    await typedDb.insert(adminUsers).values({
      email: 'admin@example.com',
      passwordHash: await hashPassword('correct-password'),
    });

    app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/api/admin', createAuthRouter(typedDb));
    app.use(errorHandler);
  });

  it('logs in with correct credentials and sets a cookie', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@example.com', password: 'correct-password' });
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie']?.[0]).toContain('admin_token=');
  });

  it('rejects bad credentials with 401', async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: 'admin@example.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('rejects /me without a cookie', async () => {
    const res = await request(app).get('/api/admin/me');
    expect(res.status).toBe(401);
  });

  it('allows /me with a valid cookie from login', async () => {
    const agent = request.agent(app);
    await agent.post('/api/admin/login').send({ email: 'admin@example.com', password: 'correct-password' });
    const res = await agent.get('/api/admin/me');
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@example.com');
  });
});
