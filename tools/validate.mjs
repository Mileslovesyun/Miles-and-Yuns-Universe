import validator from 'gltf-validator'
import { readFile } from 'node:fs/promises'
const r = await validator.validateBytes(
  await readFile(process.argv[2] || 'public/assets/kit.glb'),
)
console.log(
  process.argv[2] || 'kit',
  r.issues.numErrors,
  'errors',
  r.issues.numWarnings,
  'warnings',
  r.issues.numInfos,
  'info',
)
if (r.issues.numErrors || r.issues.numWarnings) console.log(r.issues.messages)
if (r.issues.numErrors) process.exitCode = 1
