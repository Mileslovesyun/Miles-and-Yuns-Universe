import { readFile } from 'node:fs/promises'
import { openStore } from '../server/store.mjs'

const text = await readFile(new URL('../.env', import.meta.url), 'utf8')
const match = text.split(/\r?\n/).map(line => line.trim()).find(line => line.startsWith('DATABASE_URL='))
if (!match) throw new Error('DATABASE_URL missing')
process.env.DATABASE_URL = match.slice('DATABASE_URL='.length).replace(/^['"]|['"]$/g, '')
const db = await openStore('.local-data')
try {
  for (const id of ['miles-block', 'yun-block']) {
    const bytes = await readFile(new URL(`../.local-data/characters/${id}.glb`, import.meta.url))
    await db.query(
      `INSERT INTO character_asset(id, mime, bytes, updated_at) VALUES($1,$2,$3,now())
       ON CONFLICT (id) DO UPDATE SET mime=$2, bytes=$3, updated_at=now()`,
      [id, 'model/gltf-binary', bytes]
    )
    console.log(id, bytes.length)
  }
} finally {
  await db.close()
}
