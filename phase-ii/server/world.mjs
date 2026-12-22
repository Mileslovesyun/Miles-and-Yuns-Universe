import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { unzipSync } from 'fflate'

const path = new URL('../../evidence/interior/11/Moonpine-11.zip', import.meta.url)
const archive = readFileSync(path)
if (createHash('sha256').update(archive).digest('hex') !== '0282015d5adb92b2771bf587cfbc5bf9c6f9a898debac8565702aaac9bc0e549')
  throw new Error('Protected Stage 11 package changed')
const files = unzipSync(archive)
const list = new Map(readFileSync(new URL('../../evidence/interior/11/dist.sha256', import.meta.url), 'utf8')
  .trim().split(/\r?\n/).map(line => {
    const match = /^([a-f0-9]{64})  \.\/([\w./-]+)$/.exec(line)
    if (!match) throw new Error('Invalid verified manifest')
    return [match[2], match[1]]
  }))
const trusted = new Map()
for (const [raw, bytes] of Object.entries(files)) {
  const key = raw.replace(/^\.\//, '')
  if (key.endsWith('/')) continue
  if (!list.has(key) || key.includes('..') || createHash('sha256').update(bytes).digest('hex') !== list.get(key))
    throw new Error('World archive content differs from verified manifest')
  trusted.set(key, bytes)
}
if (trusted.size !== 54) throw new Error('World archive incomplete')
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', glb: 'model/gltf-binary' }
createServer((req, res) => {
  if (req.headers.host !== '127.0.0.1:4320') { res.writeHead(403); return res.end() }
  const name = new URL(req.url, 'http://127.0.0.1:4320').pathname.slice(1) || 'index.html'
  const file = trusted.get(name)
  if (!file) { res.writeHead(404); return res.end() }
  res.writeHead(200, {
    'Content-Type': mime[name.split('.').pop()] || 'application/octet-stream',
    'Content-Security-Policy': "default-src 'self' data: blob:; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:",
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff'
  })
  res.end(file)
}).listen(4320, '127.0.0.1', () => console.log('Verified Stage 11 World: 127.0.0.1:4320'))
