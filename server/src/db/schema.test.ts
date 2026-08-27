import { describe, it, expect } from 'vitest';
import { pushSchema } from './push.js';

describe('schema', () => {
  it('creates all expected tables', async () => {
    const { client } = await pushSchema(':memory:');
    const result = await client.execute("SELECT name FROM sqlite_master WHERE type='table'");
    const names = result.rows.map((r) => r.name);
    expect(names).toEqual(
      expect.arrayContaining([
        'admin_users', 'profile', 'social_links', 'experiences', 'projects',
        'skills', 'education', 'site_settings', 'contact_messages',
      ]),
    );
  });
});
