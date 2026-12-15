import { eq } from 'drizzle-orm';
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
    expect(projectRows).toHaveLength(3);
    expect(projectRows.map((p) => p.slug)).toContain('vivahcraft');

    const skillRows = await typedDb.select().from(skills);
    expect(skillRows.length).toBeGreaterThan(10);

    const settingsRows = await typedDb.select().from(siteSettings);
    expect(settingsRows).toHaveLength(1);
  });

  it('adds later projects to an already-populated database exactly once', async () => {
    const { db } = await pushSchema(':memory:');
    const typedDb = db as unknown as Database;

    await seed(typedDb);
    // Simulate a production DB seeded before VivahCraft existed.
    await typedDb.delete(projects).where(eq(projects.slug, 'vivahcraft'));
    expect(await typedDb.select().from(projects)).toHaveLength(2);

    await seed(typedDb);
    await seed(typedDb);

    const rows = await typedDb.select().from(projects).where(eq(projects.slug, 'vivahcraft'));
    expect(rows).toHaveLength(1);
    expect(await typedDb.select().from(projects)).toHaveLength(3);
  });
});
