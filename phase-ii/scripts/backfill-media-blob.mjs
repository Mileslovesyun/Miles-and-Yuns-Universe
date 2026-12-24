// One-time recovery of any media files still on local disk into media_blob.
import { readFile } from 'node:fs/promises'
import { openStore } from '../server/store.mjs'

const db = await openStore('.local-data')
try {
  const rows = (await db.query('SELECT id FROM media')).rows
  for (const { id } of rows) {
    const original = await readFile(`.local-data/media/${id}`).catch(() => null)
    if (!original) {
      console.log(`missing ${id}`)
      continue
    }
    const preview = await readFile(`.local-data/media/${id}.webp`).catch(() => null)
    await db.query(
      `INSERT INTO media_blob(id, original, preview) VALUES($1,$2,$3)
       ON CONFLICT (id) DO NOTHING`,
      [id, original, preview]
    )
    console.log(`stored ${id} ${original.length} bytes`)
  }
} finally {
  await db.close()
}
