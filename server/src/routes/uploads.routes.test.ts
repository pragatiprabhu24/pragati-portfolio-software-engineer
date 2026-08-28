import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('uploads route', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;
  let tmpDir: string;

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'uploads-test-'));
    process.env.UPLOAD_DIR = tmpDir;
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  afterAll(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('rejects an unauthenticated upload', async () => {
    await request(app).post('/api/admin/uploads').attach('file', Buffer.from('fake'), 'test.png').expect(401);
  });

  it('accepts an authenticated image upload and returns a URL', async () => {
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('fake-image-bytes'), 'test.png');
    expect(res.status).toBe(201);
    expect(res.body.url).toMatch(/^\/uploads\//);
  });

  it('serves uploaded files with an X-Content-Type-Options: nosniff header', async () => {
    const upload = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('fake-image-bytes'), 'test.png');
    const served = await request(app).get(upload.body.url);
    expect(served.headers['x-content-type-options']).toBe('nosniff');
  });

  it('rejects a non-image file', async () => {
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('not an image'), 'test.txt');
    expect(res.status).toBe(400);
  });

  it('rejects a file over the 5MB size limit', async () => {
    const oversized = Buffer.alloc(6 * 1024 * 1024);
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', oversized, 'big.png');
    expect(res.status).toBe(400);
  });

  it('derives the saved extension from the validated mimetype, not the attacker-controlled filename', async () => {
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('<script>alert(1)</script>'), {
        filename: 'payload.html',
        contentType: 'image/png',
      });
    expect(res.status).toBe(201);
    expect(res.body.url).not.toMatch(/\.html$/);
    expect(res.body.url).toMatch(/\.png$/);
  });

  it('rejects an SVG upload (can embed executable script content)', async () => {
    const res = await request(app)
      .post('/api/admin/uploads')
      .set('Cookie', [`admin_token=${token}`])
      .attach('file', Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), {
        filename: 'image.svg',
        contentType: 'image/svg+xml',
      });
    expect(res.status).toBe(400);
  });
});
