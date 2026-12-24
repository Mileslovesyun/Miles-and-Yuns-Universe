// Build and render Character V2: node scripts/model-v2.mjs [shot names...]
// Needs Blender 4.3; set BLENDER to its path if it is not in the per-user install.
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const nested = ['Blender Foundation', 'Blender 4.3']
const blender = process.env.BLENDER || join(process.env.LOCALAPPDATA || '', 'Programs', ...nested, ...nested, 'blender.exe')
const shots = process.argv.slice(2)
const run = spawnSync(blender, [
  '-b', '--factory-startup', '--python-exit-code', '1', '-P', 'art/scripts/characters_v2.py',
  ...(shots.length ? ['--', ...shots] : []),
], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', maxBuffer: 1e8 })
if (run.error) throw run.error
console.log(run.stdout.split(/\r?\n/).filter(line => line.startsWith('STATS')).join('\n'))
if (run.status) console.error(run.stderr || run.stdout.slice(-3000))
process.exit(run.status ?? 1)
