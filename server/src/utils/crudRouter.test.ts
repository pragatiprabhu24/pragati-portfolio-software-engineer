import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { z } from 'zod';
import { pushSchema } from '../db/push.js';
import { socialLinks } from '../db/schema.js';
import { createCrudRouter } from './crudRouter.js';
import { errorHandler } from '../middleware/errorHandler.js';
import { signAdminToken } from './jwt.js';
import type { Database } from '../db/client.js';

describe('createCrudRouter', () => {
  let app: express.Express;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });

    const createSchema = z.object({ platform: z.string().min(1), url: z.string().url(), sortOrder: z.number().default(0) });
    const updateSchema = createSchema.partial();

    app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use('/social-links', createCrudRouter({ db: typedDb, table: socialLinks, createSchema, updateSchema }));
    app.use(errorHandler);
  });

  it('lists publicly with no auth', async () => {
    const res = await request(app).get('/social-links');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('rejects create without auth', async () => {
    const res = await request(app).post('/social-links').send({ platform: 'x', url: 'https://x.com' });
    expect(res.status).toBe(401);
  });

  it('creates, updates, and deletes with auth', async () => {
    const create = await request(app)
      .post('/social-links')
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'twitter', url: 'https://twitter.com/x' });
    expect(create.status).toBe(201);
    const id = create.body.id;

    const update = await request(app)
      .put(`/social-links/${id}`)
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'x' });
    expect(update.status).toBe(200);
    expect(update.body.platform).toBe('x');

    const del = await request(app).delete(`/social-links/${id}`).set('Cookie', [`admin_token=${token}`]);
    expect(del.status).toBe(204);

    const list = await request(app).get('/social-links');
    expect(list.body).toEqual([]);
  });

  it('returns 404 with a JSON error body when updating a nonexistent id', async () => {
    const res = await request(app)
      .put('/social-links/999999')
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'x' });
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTruthy();
  });

  it('returns 404 with a JSON error body when deleting a nonexistent id', async () => {
    const res = await request(app).delete('/social-links/999999').set('Cookie', [`admin_token=${token}`]);
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTruthy();
  });

  it('sets updatedAt on PUT even though the column default only applies on INSERT', async () => {
    const create = await request(app)
      .post('/social-links')
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'mastodon', url: 'https://mastodon.social/@x' });
    const createdUpdatedAt = create.body.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const update = await request(app)
      .put(`/social-links/${create.body.id}`)
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'mastodon2' });
    expect(update.status).toBe(200);
    expect(update.body.updatedAt).not.toBe(createdUpdatedAt);
  });

  it('stamps createdAt in ISO 8601 format', async () => {
    const create = await request(app)
      .post('/social-links')
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'iso-check', url: 'https://example.com' });
    expect(create.body.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });
});

describe('createCrudRouter readOnly / requireAuthOnRead options', () => {
  let app: express.Express;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });

    const createSchema = z.object({ platform: z.string().min(1), url: z.string().url(), sortOrder: z.number().default(0) });
    const updateSchema = createSchema.partial();

    app = express();
    app.use(express.json());
    app.use(cookieParser());
    app.use(
      '/public/social-links',
      createCrudRouter({ db: typedDb, table: socialLinks, createSchema, updateSchema, readOnly: true }),
    );
    app.use(
      '/admin/social-links',
      createCrudRouter({ db: typedDb, table: socialLinks, createSchema, updateSchema, requireAuthOnRead: true }),
    );
    app.use(errorHandler);
  });

  it('readOnly router only registers GET / (no write routes) and stays unauthenticated', async () => {
    const get = await request(app).get('/public/social-links');
    expect(get.status).toBe(200);

    const post = await request(app)
      .post('/public/social-links')
      .set('Cookie', [`admin_token=${token}`])
      .send({ platform: 'x', url: 'https://x.com' });
    expect(post.status).toBe(404); // route doesn't exist on the readOnly instance
  });

  it('requireAuthOnRead router rejects GET / without auth and allows it with auth', async () => {
    const unauthed = await request(app).get('/admin/social-links');
    expect(unauthed.status).toBe(401);

    const authed = await request(app).get('/admin/social-links').set('Cookie', [`admin_token=${token}`]);
    expect(authed.status).toBe(200);
  });
});
