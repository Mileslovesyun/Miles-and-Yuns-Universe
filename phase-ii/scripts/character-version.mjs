// Freeze, verify or restore a named character version.
//   node scripts/character-version.mjs freeze v1
//   node scripts/character-version.mjs verify v1
//   node scripts/character-version.mjs restore v1
// Run from phase-ii. Private files stay under ignored .local-data and in the private database;
// only names, sizes and hashes are committed. A frozen version is never overwritten.
// restore returns the files and the models the live site serves. Code returns with the git tag:
//   git checkout characters-v1 -- phase-ii   (then commit and deploy)
import { createHash } from 'node:crypto'
import { chmod, mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openStore } from '../server/store.mjs'

const [command, version = 'v1'] = process.argv.slice(2)
if (!['freeze', 'verify', 'restore'].includes(command) || !/^v\d+$/.test(version)) {
  console.error('Usage: node scripts/character-version.mjs <freeze|verify|restore> <vN>')
  process.exit(1)
}
const here = name => fileURLToPath(new URL(name, import.meta.url))
process.chdir(here('..'))
const live = here('../.local-data/characters/')
const vault = join(live, 'versions', version)
const manifestPath = here(`../art/versions/${version}.json`)
// Models the site serves: database id -> file.
const runtime = { 'miles-block': 'miles-block.glb', 'yun-block': 'yun-block.glb' }
const files = [
  'miles-block.glb', 'yun-block.glb', 'miles-block.blend', 'yun-block.blend', 'pair-block.blend',
  'miles-block-03.glb', 'yun-block-03.glb', 'miles-block-03.blend', 'yun-block-03.blend',
  'miles.webp', 'yun.webp', 'pair.webp',
  ...['denim', 'dress', 'leather-brown', 'leather-red', 'miles-hair', 'shirt', 'skin', 'yun-hair'].map(name => `maps/${name}.png`),
]
const sources = ['art/scripts/characters.py', 'art/scripts/deformation.py', 'server/walker.js']
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const read = path => readFile(path).catch(() => null)
const exists = path => stat(path).then(() => true, () => false)
const copyId = name => `${version}/${name}`

async function databaseHost() {
  const text = process.env.DATABASE_URL || await readFile(here('../.env'), 'utf8').then(
    env => env.split(/\r?\n/).find(line => line.trim().startsWith('DATABASE_URL='))?.trim().slice(13) || '', () => '')
  try { return new URL(text.trim().replace(/^['"]|['"]$/g, '')).hostname } catch { return '' }
}
const host = await databaseHost()
if (!host.endsWith('supabase.com')) {
  console.error('Stopped: DATABASE_URL does not point at the Supabase project, so the live site and the second copies cannot be reached.')
  process.exit(1)
}
console.log(`Database: ${host}`)

const db = await openStore('.local-data')
const remoteSha = async id => (await db.query(`SELECT encode(sha256(bytes),'hex') AS sha FROM character_asset WHERE id=$1`, [id])).rows[0]?.sha || null
const remoteBytes = async id => {
  const row = (await db.query('SELECT bytes FROM character_asset WHERE id=$1', [id])).rows[0]
  return row ? Buffer.from(row.bytes) : null
}
let failed = false
try {
  if (command === 'freeze') {
    if (await exists(manifestPath) || await exists(vault)) throw new Error(`${version} is already frozen; it is never overwritten`)
    const taken = await db.query('SELECT 1 FROM character_asset WHERE id LIKE $1 LIMIT 1', [`${version}/%`])
    if (taken.rows.length) throw new Error(`${version} already has copies in the database; it is never overwritten`)
    const entries = []
    for (const name of files) {
      const bytes = await readFile(join(live, name))
      const target = join(vault, name)
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, bytes, { flag: 'wx' })
      await chmod(target, 0o444)
      // Insert only: an existing frozen copy can never be replaced.
      await db.query('INSERT INTO character_asset(id, mime, bytes, updated_at) VALUES($1,$2,$3,now())', [copyId(name), 'application/octet-stream', bytes])
      const digest = sha(bytes)
      if (sha(await readFile(target)) !== digest || await remoteSha(copyId(name)) !== digest) throw new Error(`Copy of ${name} does not match`)
      entries.push({ name, bytes: bytes.length, sha256: digest })
    }
    const code = []
    for (const name of sources) code.push({ name, sha256: sha(await readFile(here(`../${name}`))) })
    await mkdir(dirname(manifestPath), { recursive: true })
    await writeFile(manifestPath, JSON.stringify({
      version, frozenAt: new Date().toISOString(), gitTag: `characters-${version}`,
      runtime, files: entries, sources: code,
    }, null, 2) + '\n', { flag: 'wx' })
    console.log(`Froze ${entries.length} files as ${version}, each with a local and a database copy`)
  } else {
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
    const wanted = new Map(manifest.files.map(item => [item.name, item.sha256]))
    const good = new Map()
    for (const item of manifest.files) {
      const local = await read(join(vault, item.name))
      const localOk = !!local && sha(local) === item.sha256
      const remoteOk = await remoteSha(copyId(item.name)) === item.sha256
      const current = await read(join(live, item.name))
      const inUse = !!current && sha(current) === item.sha256
      if (!localOk || !remoteOk) failed = true
      if (localOk) good.set(item.name, local)
      else if (remoteOk && command === 'restore') good.set(item.name, await remoteBytes(copyId(item.name)))
      console.log(`${localOk && remoteOk ? 'ok ' : 'BAD'}  ${item.name.padEnd(24)} local copy ${localOk ? 'ok' : 'MISSING'}, database copy ${remoteOk ? 'ok' : 'MISSING'}, ${inUse ? 'in use' : 'differs from file in use'}`)
    }
    if (command === 'restore') {
      // Check every file can be recovered before anything is changed.
      for (const item of manifest.files) {
        if (!good.has(item.name) || sha(good.get(item.name)) !== item.sha256) throw new Error(`Restore stopped before any change: no good copy of ${item.name}`)
      }
      failed = false
      const aside = join(live, 'replaced', new Date().toISOString().replace(/[:.]/g, '-'))
      for (const item of manifest.files) {
        const target = join(live, item.name)
        const current = await read(target)
        if (current && sha(current) === item.sha256) continue
        if (current) {
          // Keep whatever was there, so a restore never destroys newer work.
          await mkdir(dirname(join(aside, item.name)), { recursive: true })
          await writeFile(join(aside, item.name), current)
          await chmod(target, 0o666)
        }
        await mkdir(dirname(target), { recursive: true })
        await writeFile(target, good.get(item.name))
        if (sha(await readFile(target)) !== item.sha256) throw new Error(`Restored ${item.name} does not match`)
        console.log(`restored  ${item.name}${current ? `  (previous file kept in ${aside})` : ''}`)
      }
    }
    for (const [id, name] of Object.entries(manifest.runtime)) {
      const expected = wanted.get(name)
      if (command === 'restore' && await remoteSha(id) !== expected) {
        await db.query(
          `INSERT INTO character_asset(id, mime, bytes, updated_at) VALUES($1,$2,$3,now())
           ON CONFLICT (id) DO UPDATE SET mime=$2, bytes=$3, updated_at=now()`,
          [id, 'model/gltf-binary', good.get(name)]
        )
        console.log(`restored  live site model ${id}`)
      }
      const serves = await remoteSha(id) === expected
      if (!serves) failed = true
      console.log(`${serves ? 'ok ' : 'BAD'}  live site model ${id} ${serves ? 'is' : 'is NOT'} ${version}`)
    }
    for (const item of manifest.sources) {
      const same = sha(await readFile(here(`../${item.name}`))) === item.sha256
      console.log(`${same ? 'ok ' : '-- '}  ${item.name.padEnd(24)} ${same ? 'unchanged' : `changed since ${version}`}`)
    }
    console.log(`Code is not changed by this script. To return the code: git checkout ${manifest.gitTag} -- phase-ii, then commit and deploy.`)
  }
} finally {
  await db.close()
}
if (failed) process.exit(1)
