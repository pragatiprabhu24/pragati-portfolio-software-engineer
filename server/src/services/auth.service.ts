import { eq } from 'drizzle-orm';
import type { Database } from '../db/client.js';
import { adminUsers } from '../db/schema.js';
import { verifyPassword } from '../utils/password.js';
import { signAdminToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

export async function login(db: Database, email: string, password: string) {
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password');
  }
  const token = signAdminToken({ sub: user.id, email: user.email });
  return { token, email: user.email };
}
