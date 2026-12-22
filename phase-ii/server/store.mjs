import { PGlite } from '@electric-sql/pglite'
import { mkdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function openStore(root) {
  await mkdir(root, { recursive: true })
  const db = new PGlite(join(root, 'db'))
  await db.waitReady
  const migration = await readFile(new URL('./migrations/001.sql', import.meta.url), 'utf8')
  await db.exec(migration)
  return db
}
