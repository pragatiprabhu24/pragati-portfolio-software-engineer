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

  it('names the offending field in the error message', async () => {
    const res = await request(buildApp()).post('/thing').send({ name: '' });
    expect(res.body.error.message).toContain('name:');
  });

  it('names each offending field when multiple fields fail', async () => {
    const multiFieldSchema = z.object({ a: z.string().min(1), b: z.string().min(1) });
    const app = express();
    app.use(express.json());
    app.post('/thing', validate(multiFieldSchema), (req, res) => res.json({ received: req.body }));
    app.use(errorHandler);

    const res = await request(app).post('/thing').send({ a: '', b: '' });
    expect(res.body.error.message).toContain('a:');
    expect(res.body.error.message).toContain('b:');
  });
});
