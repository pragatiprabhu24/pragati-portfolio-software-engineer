import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { validate } from './validate.js';
import { errorHandler } from './errorHandler.js';

describe('validate', () => {
  const schema = z.object({ name: z.string().min(1) });

  function buildApp() {
    const app = express();
    app.use(express.json());
    app.post('/thing', validate(schema), (req, res) => res.json({ received: req.body }));
    app.use(errorHandler);
    return app;
  }

  it('passes through valid input', async () => {
    const res = await request(buildApp()).post('/thing').send({ name: 'ok' });
    expect(res.status).toBe(200);
    expect(res.body.received.name).toBe('ok');
  });

  it('rejects invalid input with 400', async () => {
    const res = await request(buildApp()).post('/thing').send({ name: '' });
    expect(res.status).toBe(400);
  });
});
