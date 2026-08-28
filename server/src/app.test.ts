import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { pushSchema } from './db/push.js';
import { createApp } from './app.js';
import type { Database } from './db/client.js';

describe('app', () => {
  it('responds to a health check', async () => {
    const { db } = await pushSchema(':memory:');
    const app = createApp(db as unknown as Database);
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('returns 404 for an unknown route', async () => {
    const { db } = await pushSchema(':memory:');
    const app = createApp(db as unknown as Database);
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
  });
});
