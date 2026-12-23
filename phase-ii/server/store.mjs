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
    return openPostgres(url)
  }
  if (url && resolve(root) === resolve('.local-data')) return openPostgres(url)
  const { PGlite } = await import('@electric-sql/pglite')
  const db = new PGlite(join(root, 'db'))
  await db.waitReady
  for (const file of ['001.sql', '002.sql', '003.sql']) {
    await db.exec(await readFile(new URL(`./migrations/${file}`, import.meta.url), 'utf8'))
  }
  return db
}
