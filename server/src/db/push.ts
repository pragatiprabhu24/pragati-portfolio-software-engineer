import { pathToFileURL } from 'node:url';
import { connect } from './client.js';

// Connects and brings the schema up to date by applying the SQL migrations in
// server/drizzle (generated with `npm run db:generate` after editing
// schema.ts). Already-applied migrations are skipped, so this is safe to run
// on every boot.
export async function pushSchema(url: string) {
  const { db, migrate } = connect(url);
  await migrate();
  return { db };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { env } = await import('../config/env.js');
  await pushSchema(env.DATABASE_URL);
  console.log('Migrations applied.');
  process.exit(0);
}
