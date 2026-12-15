import { describe, it, expect } from 'vitest';
import { sql } from 'drizzle-orm';
import { pushSchema } from './push.js';

describe('schema', () => {
  it('creates all expected tables', async () => {
    const { db } = await pushSchema(':memory:');
    const result = (await db.execute(
      sql`SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public'`,
    )) as unknown as { rows: { name: string }[] };
    const names = result.rows.map((r) => r.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'admin_users', 'profile', 'social_links', 'experiences', 'projects',
        'skills', 'education', 'site_settings', 'contact_messages',
      ]),
    );
  });
});
