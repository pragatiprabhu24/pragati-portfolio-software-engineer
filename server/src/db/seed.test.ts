import { describe, it, expect } from 'vitest';
import { pushSchema } from './push.js';
import { seed } from './seed.js';
import { adminUsers, profile, experiences, projects, skills, siteSettings } from './schema.js';
import type { Database } from './client.js';

describe('seed', () => {
  it('populates the database with real content and is idempotent', async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;

    await seed(typedDb);
    await seed(typedDb); // second run must not duplicate rows

    const admins = await typedDb.select().from(adminUsers);
    expect(admins).toHaveLength(1);

    const profileRows = await typedDb.select().from(profile);
    expect(profileRows).toHaveLength(1);
    expect(profileRows[0]?.name).toBe('Pragati Prabhu');

    const experienceRows = await typedDb.select().from(experiences);
    expect(experienceRows).toHaveLength(3);
    expect(experienceRows.map((e) => e.company)).toEqual(
      expect.arrayContaining(['Akni Ai Private Limited', 'Rytsense Technology', 'Footprynt']),
    );

    const projectRows = await typedDb.select().from(projects);
    expect(projectRows).toHaveLength(2);

    const skillRows = await typedDb.select().from(skills);
    expect(skillRows.length).toBeGreaterThan(10);

    const settingsRows = await typedDb.select().from(siteSettings);
    expect(settingsRows).toHaveLength(1);
  });
});
