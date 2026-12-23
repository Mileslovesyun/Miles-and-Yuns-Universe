import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unzipSync } from 'fflate'
import { build } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const local = name => fileURLToPath(new URL(name, import.meta.url)).replaceAll('\\', '/')
const archive = await readFile(new URL('../../evidence/interior/11/Moonpine-11.zip', import.meta.url))
if (createHash('sha256').update(archive).digest('hex') !== '0282015d5adb92b2771bf587cfbc5bf9c6f9a898debac8565702aaac9bc0e549') {
  throw new Error('Protected Stage 11 package changed')
}
const files = unzipSync(archive)
const list = new Map((await readFile(new URL('../../evidence/interior/11/dist.sha256', import.meta.url), 'utf8'))
  .trim().split(/\r?\n/).map(line => {
    const match = /^([a-f0-9]{64})  \.\/([\w./-]+)$/.exec(line)
    if (!match) throw new Error('Invalid verified manifest')
    return [match[2], match[1]]
  }))
const trusted = new Map()
for (const [raw, bytes] of Object.entries(files)) {
  const key = raw.replace(/^\.\//, '')
  if (key.endsWith('/')) continue
  if (!list.has(key) || key.includes('..') || createHash('sha256').update(bytes).digest('hex') !== list.get(key)) {
    throw new Error('World archive content differs from verified manifest')
  }
  trusted.set(key, bytes)
}
if (trusted.size !== 54) throw new Error('World archive incomplete')

const main = local('../../src/main.ts')
const bundle = await build({
  configFile: false, logLevel: 'error', publicDir: false,
  resolve: { alias: { 'three/addons': local('../node_modules/three/examples/jsm'), three: local('../node_modules/three/build/three.module.js') } },
  plugins: [{
    name: 'local-walker', enforce: 'pre', transform(code, id) {
      if (id !== main) return
      const render = 'renderer.render(scene, plan ? map : camera)'
      if (!code.includes(render)) throw new Error('World render hook changed')
      return `import { walker } from ${JSON.stringify(local('../server/walker.js'))}\n` +
        code.replace('const visitor = new Visitor()', 'const avatar = walker(() => { dirty = true }); const visitor = new Visitor()')
          .replace(render, 'renderer.render(scene, avatar(scene, camera, walking && !guided && !plan && !visitor.onResidenceRoute, dt, still) ?? (plan ? map : camera))')
    }
  }],
  build: { write: false, assetsDir: 'walk-client', rollupOptions: { input: main } },
})
for (const file of bundle.output) {
  if (!file.fileName.startsWith('walk-client/')) throw new Error('Unexpected client path')
  trusted.set(file.fileName, Buffer.from(file.code ?? file.source))
}
const entry = bundle.output.find(file => file.isEntry).fileName
const play = Buffer.from(trusted.get('index.html')).toString()
  .replace(/src="\/assets\/index-[^"]+\.js"/, `src="/world/${entry}"`)
  .replace('</head>', '<link rel="stylesheet" href="/world/explore.css"><script defer src="/world/explore.js"></script></head>')
  .replaceAll('"/assets/', '"/world/assets/')
  .replaceAll("'/assets/", "'/world/assets/")
trusted.set('play.html', Buffer.from(play))
trusted.set('explore.css', await readFile(new URL('../server/explore.css', import.meta.url)))
trusted.set('explore.js', await readFile(new URL('../server/explore.js', import.meta.url)))

const out = join(root, 'dist', 'world')
for (const [name, bytes] of trusted) {
  const dest = join(out, name)
  await mkdir(dirname(dest), { recursive: true })
  let body = bytes
  if (/\.(html|js|css)$/.test(name) || name === 'play.html') {
    body = Buffer.from(Buffer.from(bytes).toString()
      .replaceAll('"/assets/', '"/world/assets/')
      .replaceAll("'/assets/", "'/world/assets/")
      .replaceAll('"/walk-client/', '"/world/walk-client/')
      .replaceAll("'/walk-client/", "'/world/walk-client/"))
  }
  await writeFile(dest, body)
}
console.log('Wrote Vercel world client to dist/world')
