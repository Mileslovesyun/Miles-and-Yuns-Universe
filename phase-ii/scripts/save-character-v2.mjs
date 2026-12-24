// Save the current Character V2 study without changing the models in use.
//   node scripts/save-character-v2.mjs
// Run from phase-ii. Private files stay under ignored .local-data and in the private database.
// Live site models remain Character V1 (`miles-block`, `yun-block`).
import { createHash } from 'node:crypto'
import { chmod, mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openStore } from '../server/store.mjs'

const here = name => fileURLToPath(new URL(name, import.meta.url))
process.chdir(here('..'))
const live = here('../.local-data/characters/')
const source = join(live, 'v2')
const vault = join(live, 'versions', 'v2')
const manifestPath = here('../art/versions/v2.json')
const files = ['yun-v2.glb', 'miles-v2.glb', 'pair-v2.blend']
const sources = ['art/scripts/characters_v2.py', 'scripts/model-v2.mjs']
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const copyId = name => `v2/${name}`
const exists = path => stat(path).then(() => true, () => false)

async function databaseHost() {
  const text = process.env.DATABASE_URL || await readFile(here('../.env'), 'utf8').then(
    env => env.split(/\r?\n/).find(line => line.trim().startsWith('DATABASE_URL='))?.trim().slice(13) || '', () => '')
  try { return new URL(text.trim().replace(/^['"]|['"]$/g, '')).hostname } catch { return '' }
}
const host = await databaseHost()
if (!host.endsWith('supabase.com')) {
  console.error('Stopped: DATABASE_URL does not point at the Supabase project, so the second copies cannot be reached.')
  process.exit(1)
}
console.log(`Database: ${host}`)

const db = await openStore('.local-data')
const remoteSha = async id => (await db.query(`SELECT encode(sha256(bytes),'hex') AS sha FROM character_asset WHERE id=$1`, [id])).rows[0]?.sha || null
try {
  if (await exists(manifestPath) || await exists(vault)) throw new Error('v2 is already saved; it is never overwritten')
  const taken = await db.query('SELECT 1 FROM character_asset WHERE id LIKE $1 LIMIT 1', ['v2/%'])
  if (taken.rows.length) throw new Error('v2 already has copies in the database; it is never overwritten')
  const v1 = JSON.parse(await readFile(here('../art/versions/v1.json'), 'utf8'))
  for (const item of v1.files) {
    const digest = sha(await readFile(join(live, item.name)))
    if (digest !== item.sha256) throw new Error(`${item.name} is no longer Character V1`)
  }
  for (const [id, name] of Object.entries(v1.runtime)) {
    if (await remoteSha(id) !== v1.files.find(item => item.name === name).sha256) {
      throw new Error(`live site model ${id} is not Character V1`)
    }
  }
  const entries = []
  for (const name of files) {
    const bytes = await readFile(join(source, name))
    const target = join(vault, name)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, bytes, { flag: 'wx' })
    await chmod(target, 0o444)
    await db.query('INSERT INTO character_asset(id, mime, bytes, updated_at) VALUES($1,$2,$3,now())', [copyId(name), 'application/octet-stream', bytes])
    const digest = sha(bytes)
    if (sha(await readFile(target)) !== digest || await remoteSha(copyId(name)) !== digest) throw new Error(`Copy of ${name} does not match`)
    entries.push({ name, bytes: bytes.length, sha256: digest })
  }
  const code = []
  for (const name of sources) code.push({ name, sha256: sha(await readFile(here(`../${name}`))) })
  await mkdir(dirname(manifestPath), { recursive: true })
  await writeFile(manifestPath, JSON.stringify({
    version: 'v2',
    savedAt: new Date().toISOString(),
    runtime: v1.runtime,
    note: 'Study only. The world and Us preview continue to use Character V1.',
    files: entries,
    sources: code,
  }, null, 2) + '\n', { flag: 'wx' })
  console.log(`Saved ${entries.length} V2 files, each with a local and a database copy`)
  console.log('Live site models remain Character V1')
} finally {
  await db.close()
}
