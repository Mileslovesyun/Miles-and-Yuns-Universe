import pg from 'pg'
import { mkdir, readFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'

function cleanUrl(value) {
  return String(value || '').trim().replace(/^['"]|['"]$/g, '')
}

function serverlessUrl(url) {
  const parsed = new URL(url)
  if (process.env.VERCEL && parsed.hostname.includes('pooler.supabase.com')) {
    parsed.port = '6543'
    parsed.searchParams.set('pgbouncer', 'true')
  }
  return parsed.toString()
}

async function localDatabaseUrl() {
  if (process.env.DATABASE_URL) return cleanUrl(process.env.DATABASE_URL)
  if (process.env.VERCEL) return ''
  try {
    const text = await readFile(new URL('../.env', import.meta.url), 'utf8')
    const match = text.split(/\r?\n/).map(line => line.trim()).find(line => line.startsWith('DATABASE_URL='))
    return match ? cleanUrl(match.slice('DATABASE_URL='.length)) : ''
  } catch {
    return ''
  }
}

const mediaSchema = `
CREATE TABLE IF NOT EXISTS media_blob (
  id text PRIMARY KEY REFERENCES media(id) ON DELETE CASCADE,
  original bytea NOT NULL,
  preview bytea
);
CREATE TABLE IF NOT EXISTS media_part (
  owner text NOT NULL REFERENCES person(id),
  upload_key text NOT NULL,
  part int NOT NULL,
  bytes bytea NOT NULL,
  PRIMARY KEY (owner, upload_key, part)
);
ALTER TABLE media_blob ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_part ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE media_blob, media_part FROM PUBLIC;
`

const profileSchema = `
CREATE TABLE IF NOT EXISTS profile_photo (
  person text PRIMARY KEY REFERENCES person(id),
  media_id text NOT NULL REFERENCES media(id),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS push_subscription (
  id text PRIMARY KEY,
  person text NOT NULL REFERENCES person(id),
  device_id text NOT NULL REFERENCES device(id),
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profile_photo ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscription ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE profile_photo, push_subscription FROM PUBLIC;
`

async function openPostgres(url) {
  const client = new pg.Client({
    connectionString: process.env.VERCEL ? serverlessUrl(url) : url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 8000,
  })
  await client.connect()
  return {
    query: (text, params) => client.query(text, params),
    exec: async sql => { await client.query(sql) },
    close: () => client.end(),
  }
}

export async function openStore(root) {
  await mkdir(root, { recursive: true })
  const url = await localDatabaseUrl()
  if (process.env.VERCEL) {
    if (!url) throw new Error('DATABASE_URL is not set')
    const db = await openPostgres(url)
    await db.exec(mediaSchema)
    await db.exec(profileSchema)
    return db
  }
  if (url && resolve(root) === resolve('.local-data')) {
    const db = await openPostgres(url)
    await db.exec(mediaSchema)
    await db.exec(profileSchema)
    return db
  }
  const { PGlite } = await import('@electric-sql/pglite')
  const db = new PGlite(join(root, 'db'))
  await db.waitReady
  for (const file of ['001.sql', '002.sql', '003.sql', '004.sql', '005.sql']) {
    await db.exec(await readFile(new URL(`./migrations/${file}`, import.meta.url), 'utf8'))
  }
  return db
}
