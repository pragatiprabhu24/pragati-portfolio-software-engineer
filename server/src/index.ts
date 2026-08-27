import { createDb } from './db/client.js';
import { createApp } from './app.js';
import { env } from './config/env.js';

const db = createDb(env.DATABASE_URL);
const app = createApp(db);

app.listen(env.PORT, () => {
  console.log(`Server listening on port ${env.PORT}`);
});
