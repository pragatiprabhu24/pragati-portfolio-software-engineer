import { createClient } from '@libsql/client';
import * as schema from './schema.js';
import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { drizzle } from 'drizzle-orm/libsql';
import { pathToFileURL } from 'node:url';

export async function pushSchema(url: string, authToken?: string) {
  const client = createClient({ url, authToken });
  const db = drizzle(client, { schema });

  for (const table of Object.values(schema)) {
    const config = getTableConfig(table);
    const columns = config.columns
      .map((col) => {
        const type = col.getSQLType() === 'integer' ? 'INTEGER' : 'TEXT';
        const notNull = col.notNull ? 'NOT NULL' : '';
        const pk = col.primary ? 'PRIMARY KEY AUTOINCREMENT' : '';
        const unique = col.isUnique ? 'UNIQUE' : '';
        return `"${col.name}" ${type} ${pk} ${notNull} ${unique}`.replace(/\s+/g, ' ').trim();
      })
      .join(', ');
    await client.execute(`CREATE TABLE IF NOT EXISTS "${config.name}" (${columns})`);
  }

  return { db, client };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { env } = await import('../config/env.js');
  await pushSchema(env.DATABASE_URL, env.DATABASE_AUTH_TOKEN);
  console.log('Schema pushed to', env.DATABASE_URL);
}
