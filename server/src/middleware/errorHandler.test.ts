import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { AppError } from '../utils/AppError.js';
import { errorHandler } from './errorHandler.js';

function buildApp() {
  const app = express();
  app.get('/boom', () => {
    throw new AppError(418, 'I am a teapot');
  });
  app.get('/unexpected', () => {
    throw new Error('raw error');
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('returns the AppError status code and message', async () => {
    const res = await request(buildApp()).get('/boom');
    expect(res.status).toBe(418);
    expect(res.body.error.message).toBe('I am a teapot');
  });

  it('returns 500 with a generic message for unexpected errors', async () => {
    const res = await request(buildApp()).get('/unexpected');
    expect(res.status).toBe(500);
    expect(res.body.error.message).toBe('Internal server error');
  });
});
