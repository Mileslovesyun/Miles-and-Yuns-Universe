import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { zipSync, unzipSync, strToU8 } from 'fflate'

const root = resolve('..')
const names = execFileSync('git', ['-C', root, 'ls-files', '-z', '--', 'phase-ii', 'docs/phase-ii-production'])
  .toString().split('\0').filter(Boolean)
if (names.length < 30) throw new Error('Expected local app and evidence files to be committed first')
const sha256 = data => createHash('sha256').update(data).digest('hex')
const entries = {}, hashes = []
for (const name of names) {
  if (name.includes('..') || /(^|\/)(node_modules|dist|\.local-data|\.env)(\/|$)/.test(name)) throw new Error('Unsafe file: ' + name)
  if (name.startsWith('docs/phase-ii-production/evidence/') && !/\.png$/.test(name)) throw new Error('Unexpected evidence format')
  const contents = readFileSync(join(root, name))
  if (!name.endsWith('.png') && /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY|AKIA[0-9A-Z]{16}/.test(contents.toString()))
    throw new Error('Potential secret in ' + name)
  entries[name] = new Uint8Array(contents)
  hashes.push({ path: name, sha256: sha256(contents), bytes: contents.length })
}
entries['REVIEW-MANIFEST.json'] = strToU8(JSON.stringify({
  note: 'Synthetic-only local Release 1; no personal data, protected Stage 11 assets or dependencies.',
  base: 'a85cdc005f62467751e35da27d76a06338bf69a7',
  files: hashes
}, null, 2))
const output = resolve('../../Our-Little-Universe-R1-Gate-C-Review.zip')
const zipped = zipSync(entries, { level: 5 })
writeFileSync(output, zipped, { flag: 'w' })
const unpacked = unzipSync(zipped)
for (const { path, sha256: expected } of hashes) {
  if (!unpacked[path] || sha256(unpacked[path]) !== expected) throw new Error('Archive mismatch: ' + path)
}
if (Object.keys(unpacked).length !== hashes.length + 1) throw new Error('Archive inventory mismatch')
console.log(JSON.stringify({ output, files: hashes.length + 1, bytes: zipped.length, sha256: sha256(zipped) }, null, 2))
