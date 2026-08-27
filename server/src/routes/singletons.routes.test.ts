import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { seed } from '../db/seed.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('profile and settings routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    await seed(typedDb);
    app = createApp(typedDb);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('reads the seeded profile publicly', async () => {
    const res = await request(app).get('/api/profile');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Pragati Prabhu');
  });

  it('updates settings with a valid accent color', async () => {
    const res = await request(app)
      .put('/api/admin/settings')
      .set('Cookie', [`admin_token=${token}`])
      .send({ accentColor: '#00FF00' });
    expect(res.status).toBe(200);
  });

  it('rejects a low-contrast accent color with a proper JSON error response (not a hang)', async () => {
    const res = await request(app)
      .put('/api/admin/settings')
      .set('Cookie', [`admin_token=${token}`])
      .send({ accentColor: '#0C0C0F' })
      .timeout(5000);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { message: 'Accent color does not have enough contrast against the selected theme background' },
    });
  });

  it('sets updatedAt on PUT even though the column default only applies on INSERT', async () => {
    const before = await request(app).get('/api/settings');
    const beforeUpdatedAt = before.body.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const res = await request(app)
      .put('/api/admin/settings')
      .set('Cookie', [`admin_token=${token}`])
      .send({ heroHeadline: 'New Headline' });
    expect(res.status).toBe(200);
    expect(res.body.updatedAt).not.toBe(beforeUpdatedAt);
  });

  it('rejects GET /api/admin/profile and /api/admin/settings without auth', async () => {
    await request(app).get('/api/admin/profile').expect(401);
    await request(app).get('/api/admin/settings').expect(401);
  });
});

describe('profile route when no profile row exists', () => {
  it('returns a proper JSON 404 (not a hang) instead of the request stalling', async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;
    // Deliberately skip seed() so the profile table is empty, exercising the
    // asyncHandler-wrapped `throw new AppError(404, 'Profile not set')` branch.
    const unseededApp = createApp(typedDb);

    const res = await request(unseededApp).get('/api/profile').timeout(5000);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { message: 'Profile not set' } });
  });
});
