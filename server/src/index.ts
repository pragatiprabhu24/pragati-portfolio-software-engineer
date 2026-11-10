import { createDb } from './db/client.js';
import { pushSchema } from './db/push.js';
import { seed } from './db/seed.js';
import { createApp } from './app.js';
import { env } from './config/env.js';

// Both steps are idempotent (CREATE TABLE IF NOT EXISTS; seed skips any table
// that already has rows), so running them on every boot means a fresh hosted
// database is ready on first deploy with no manual setup step.
await pushSchema(env.DATABASE_URL, env.DATABASE_AUTH_TOKEN);
const db = createDb(env.DATABASE_URL, env.DATABASE_AUTH_TOKEN);
await seed(db);

const app = createApp(db);

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});
