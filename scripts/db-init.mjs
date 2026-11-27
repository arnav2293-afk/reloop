// Creates the ReLoop tables and loads the demo data into the database in DATABASE_URL.
// Usage:  DATABASE_URL="postgresql://..." npm run db:init
//         add --schema-only to skip the demo data.
import { readFile } from 'node:fs/promises';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Set DATABASE_URL first, e.g. DATABASE_URL="postgresql://..." npm run db:init');
  process.exit(1);
}

const local = /localhost|127\.0\.0\.1/.test(url);
const client = new pg.Client({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false } });
const files = ['db/schema.sql', ...(process.argv.includes('--schema-only') ? [] : ['db/seed.sql'])];

try {
  await client.connect();
  const { rows } = await client.query("select to_regclass('public.users') as t");
  if (rows[0].t) {
    console.log('Tables already exist; nothing to do. To start over, drop the tables first.');
  } else {
    for (const f of files) {
      await client.query(await readFile(f, 'utf8'));
      console.log(`Loaded ${f}`);
    }
    console.log('Done. Demo accounts use the password: password123');
  }
} catch (err) {
  console.error('Database setup failed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
