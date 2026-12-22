import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { resolve, join, relative } from 'node:path'
import { createHash } from 'node:crypto'

if (process.env.OLU_LOCAL_SERVER_STOPPED !== 'yes') {
  console.error('Stop the local server and set OLU_LOCAL_SERVER_STOPPED=yes before a cold-copy rehearsal.')
  process.exit(1)
}
const from = resolve('.local-data'), root = resolve('.local-data-backups')
const destination = join(root, new Date().toISOString().replace(/[:.]/g, '-'))
await mkdir(root, { recursive: true })
await cp(from, destination, { recursive: true, errorOnExist: true, force: false })
const records = []
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = join(dir, entry.name)
    if (entry.isDirectory()) await walk(name)
    else if (entry.isFile()) records.push({
      name: relative(destination, name).replaceAll('\\', '/'),
      sha256: createHash('sha256').update(await readFile(name)).digest('hex')
    })
  }
}
await walk(destination)
await writeFile(join(destination, 'CHECKSUMS.json'), JSON.stringify(records, null, 2))
console.log('Cold local recovery copy written. Stop the app before copying; not an independent or encrypted production backup.')
