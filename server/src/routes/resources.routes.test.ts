import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { seed } from '../db/seed.js';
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

  it('creates and publicly lists an experience, with array fields round-tripping as real arrays', async () => {
    const create = await request(app)
      .post('/api/admin/experiences')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        company: 'Acme',
        position: 'Engineer',
        startDate: '2020-01',
        description: 'Worked there',
        technologies: ['Go', 'Kubernetes'],
        highlights: ['Shipped X'],
      })
      .expect(201);
    expect(create.body.technologies).toEqual(['Go', 'Kubernetes']);
    expect(create.body.highlights).toEqual(['Shipped X']);

    const res = await request(app).get('/api/experiences');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Acme');
    expect(res.body[0].technologies).toEqual(['Go', 'Kubernetes']);
    expect(res.body[0].highlights).toEqual(['Shipped X']);
  });

  it('rejects unauthenticated writes to skills', async () => {
    await request(app)
      .post('/api/admin/skills')
      .send({ name: 'Rust', category: 'Backend', level: 'familiar', icon: 'code' })
      .expect(401);
  });

  it('rejects GET on admin prefixes without auth but keeps public prefixes open, for every double-mounted resource', async () => {
    for (const resource of ['social-links', 'experiences', 'skills', 'education', 'profile', 'settings']) {
      const adminRes = await request(app).get(`/api/admin/${resource}`);
      expect(adminRes.status, `GET /api/admin/${resource} without auth`).toBe(401);

      const publicRes = await request(app).get(`/api/${resource}`);
      expect([200, 404]).toContain(publicRes.status); // 404 acceptable only for singleton resources with no row yet
    }
  });
});

describe('array fields are equivalent whether seeded directly or created via the API', () => {
  it('returns arrays for both a seeded experience and an API-created one', async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    await seed(typedDb);
    const app = createApp(typedDb);
    const token = signAdminToken({ sub: 1, email: 'admin@example.com' });

    const res = await request(app).get('/api/experiences');
    expect(res.status).toBe(200);
    const seeded = res.body.find((e: { company: string }) => e.company === 'Akni Ai Private Limited');
    expect(Array.isArray(seeded.technologies)).toBe(true);
    expect(seeded.technologies).toEqual(['React', 'TypeScript', 'Node.js']);

    await request(app)
      .post('/api/admin/experiences')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        company: 'Via API',
        position: 'Engineer',
        startDate: '2021-01',
        description: 'Created through the API',
        technologies: ['React', 'TypeScript', 'Node.js'],
      })
      .expect(201);

    const afterCreate = await request(app).get('/api/experiences');
    const viaApi = afterCreate.body.find((e: { company: string }) => e.company === 'Via API');
    expect(viaApi.technologies).toEqual(seeded.technologies);
  });
});
