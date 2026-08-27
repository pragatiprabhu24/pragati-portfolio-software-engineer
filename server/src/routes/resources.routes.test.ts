import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('resource routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('creates and publicly lists an experience', async () => {
    await request(app)
      .post('/api/admin/experiences')
      .set('Cookie', [`admin_token=${token}`])
      .send({ company: 'Acme', position: 'Engineer', startDate: '2020-01', description: 'Worked there' })
      .expect(201);

    const res = await request(app).get('/api/experiences');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Acme');
  });

  it('rejects unauthenticated writes to skills', async () => {
    await request(app)
      .post('/api/admin/skills')
      .send({ name: 'Rust', category: 'Backend', level: 'familiar', icon: 'code' })
      .expect(401);
  });
});
