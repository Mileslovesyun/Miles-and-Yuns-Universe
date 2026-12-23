import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const path = relative => fileURLToPath(new URL(relative, import.meta.url)).replaceAll('\\', '/')
const result = await build({
  configFile: false,
  logLevel: 'error',
  resolve: { alias: { 'three/addons': path('../node_modules/three/examples/jsm'), three: path('../node_modules/three/build/three.module.js') } },
  build: { write: false, minify: false, lib: { entry: path('../../src/navigation/walk.ts'), formats: ['es'] } },
})
const chunk = [result].flat()[0].output.find(item => item.isEntry)
await writeFile(new URL('../server/walk-clear.mjs', import.meta.url), chunk.code)
console.log('Wrote server/walk-clear.mjs')
