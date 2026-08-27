import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AdminTokenPayload {
  sub: number;
  email: string;
}

export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === 'string' || !('sub' in decoded) || !('email' in decoded)) {
    throw new Error('Malformed token payload');
  }
  const { sub, email } = decoded as unknown as AdminTokenPayload;
  return { sub, email };
}
