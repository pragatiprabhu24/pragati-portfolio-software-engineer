import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { pushSchema } from '../db/push.js';
import { createApp } from '../app.js';
import { signAdminToken } from '../utils/jwt.js';
import type { Database } from '../db/client.js';

describe('contact routes', () => {
  let app: ReturnType<typeof createApp>;
  let token: string;

  beforeAll(async () => {
    const { db } = await pushSchema(':memory:');
    app = createApp(db as unknown as Database);
    token = signAdminToken({ sub: 1, email: 'admin@example.com' });
  });

  it('accepts a valid submission', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ name: 'Jane', email: 'jane@example.com', subject: 'Hi', message: 'Hello there', website: '' });
    expect(res.status).toBe(201);
  });

  it('silently rejects a honeypot-filled submission', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({ name: 'Bot', email: 'bot@example.com', subject: 'Hi', message: 'Hello', website: 'http://spam.com' });
    expect(res.status).toBe(201); // looks successful to the bot, but is not persisted

    const list = await request(app).get('/api/admin/messages').set('Cookie', [`admin_token=${token}`]);
    expect(list.body.find((m: { email: string }) => m.email === 'bot@example.com')).toBeUndefined();
  });

  it('lets an admin list, mark read, and delete messages', async () => {
    await request(app)
      .post('/api/contact')
      .send({ name: 'Jane', email: 'jane2@example.com', subject: 'Hi', message: 'Hello there', website: '' });

    const list = await request(app).get('/api/admin/messages').set('Cookie', [`admin_token=${token}`]);
    const message = list.body.find((m: { email: string }) => m.email === 'jane2@example.com');
    expect(message.isRead).toBe(false);

    const marked = await request(app)
      .patch(`/api/admin/messages/${message.id}/read`)
      .set('Cookie', [`admin_token=${token}`]);
    expect(marked.body.isRead).toBe(true);

    await request(app).delete(`/api/admin/messages/${message.id}`).set('Cookie', [`admin_token=${token}`]).expect(204);
  });

  it('returns a proper 404 JSON response (not a hang) when marking a nonexistent message as read', async () => {
    const res = await request(app)
      .patch('/api/admin/messages/999999/read')
      .set('Cookie', [`admin_token=${token}`]);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error.message');
  });

  it('returns a proper 404 JSON response (not a hang) when deleting a nonexistent message', async () => {
    const res = await request(app)
      .delete('/api/admin/messages/999999')
      .set('Cookie', [`admin_token=${token}`]);
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error.message');
  });
});
