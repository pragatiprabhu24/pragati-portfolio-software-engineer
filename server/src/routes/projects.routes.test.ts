import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('projects routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('creates a project with an auto-generated slug and fetches it by slug', async () => {
    const create = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        name: 'My New Project',
        description: 'short',
        detailedDescription: 'long',
        technologies: ['React', 'TypeScript'],
        category: 'Web',
        images: [],
      });
    expect(create.status).toBe(201);
    expect(create.body.slug).toBe('my-new-project');
    expect(create.body.technologies).toEqual(['React', 'TypeScript']);
    expect(create.body.images).toEqual([]);

    const bySlug = await request(app).get('/api/projects/my-new-project');
    expect(bySlug.status).toBe(200);
    expect(bySlug.body.name).toBe('My New Project');
    expect(bySlug.body.technologies).toEqual(['React', 'TypeScript']);
  });

  it('rejects a duplicate project name with a 409 instead of a raw 500', async () => {
    const first = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        name: 'Duplicate Project',
        description: 'short',
        detailedDescription: 'long',
        category: 'Web',
      });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        name: 'Duplicate Project',
        description: 'short 2',
        detailedDescription: 'long 2',
        category: 'Web',
      });
    expect(second.status).toBe(409);
    expect(second.body.error.message).toBeTruthy();
  });

  it('updates updatedAt on PUT', async () => {
    const create = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', [`admin_token=${token}`])
      .send({
        name: 'Timestamped Project',
        description: 'short',
        detailedDescription: 'long',
        category: 'Web',
      });
    expect(create.status).toBe(201);
    const createdUpdatedAt = create.body.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const update = await request(app)
      .put(`/api/admin/projects/${create.body.id}`)
      .set('Cookie', [`admin_token=${token}`])
      .send({ description: 'updated description' });
    expect(update.status).toBe(200);
    expect(update.body.updatedAt).not.toBe(createdUpdatedAt);
  });

  it('rejects GET on the admin prefix without auth, but keeps the public prefix open', async () => {
    const adminRes = await request(app).get('/api/admin/projects');
    expect(adminRes.status).toBe(401);

    const publicRes = await request(app).get('/api/projects');
    expect(publicRes.status).toBe(200);
  });

  it('returns 404 for an unknown slug', async () => {
    await request(app).get('/api/projects/does-not-exist').expect(404);
  });

  it('returns a JSON 404 error body (not a hang) when fetching a nonexistent slug', async () => {
    const res = await request(app).get('/api/projects/no-such-project');
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTruthy();
  });

  it('returns a JSON 404 error body when updating a nonexistent project id', async () => {
    const res = await request(app)
      .put('/api/admin/projects/999999')
      .set('Cookie', [`admin_token=${token}`])
      .send({ name: 'Does Not Exist' });
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTruthy();
  });

  it('returns a JSON 404 error body when deleting a nonexistent project id', async () => {
    const res = await request(app)
      .delete('/api/admin/projects/999999')
      .set('Cookie', [`admin_token=${token}`]);
    expect(res.status).toBe(404);
    expect(res.body.error.message).toBeTruthy();
  });
});
