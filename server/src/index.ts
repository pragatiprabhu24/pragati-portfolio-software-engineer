import { pushSchema } from './db/push.js';
import { seed } from './db/seed.js';
import { createApp } from './app.js';
import { env } from './config/env.js';

// Both steps are idempotent (applied migrations are skipped; seed skips any
// table that already has rows), so running them on every boot means a fresh
// hosted database is ready on first deploy with no manual setup step.
const { db } = await pushSchema(env.DATABASE_URL);
await seed(db);

const app = createApp(db);

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});
