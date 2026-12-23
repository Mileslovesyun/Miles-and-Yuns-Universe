import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const cwd = fileURLToPath(new URL('../', import.meta.url))
execFileSync('blender', ['-b', '-t', '2', '--factory-startup', '--python-exit-code', '1',
  '-P', 'art/scripts/deformation.py', '--', '--fit'], { cwd, stdio: 'inherit' })
const dir = `${cwd}.local-data/characters/pose-03/`
const images = ['Yun', 'Miles'].flatMap(name =>
  ['half', 'closed', 'closed-angle', 'hand'].map(view => `${name}-${view}`))
images.push('front', 'quarter', 'Yun-side', 'Miles-side')
const tiles = await Promise.all(images.map(async (name, i) => ({
  input: await sharp(`${dir}${name}.png`).resize(300).png().toBuffer(),
  left: (i % 4) * 300, top: Math.floor(i / 4) * 300
})))
await sharp({ create: { width: 1200, height: 900, channels: 3, background: 'white' } })
  .composite(tiles).png().toFile(`${dir}proof.png`)
