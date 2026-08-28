import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { asyncHandler } from './asyncHandler.js';

describe('asyncHandler', () => {
  it('calls next with the error when the wrapped handler rejects', async () => {
    const error = new Error('boom');
    const handler = asyncHandler(async () => {
      throw error;
    });
    const next = vi.fn() as unknown as NextFunction;

    handler({} as Request, {} as Response, next);
    await new Promise((resolve) => setImmediate(resolve));

    expect(next).toHaveBeenCalledWith(error);
  });

  it('does not call next when the wrapped handler resolves', async () => {
    const handler = asyncHandler(async () => {
      // no-op success path
    });
    const next = vi.fn() as unknown as NextFunction;

    handler({} as Request, {} as Response, next);
    await new Promise((resolve) => setImmediate(resolve));

    expect(next).not.toHaveBeenCalled();
  });
});
