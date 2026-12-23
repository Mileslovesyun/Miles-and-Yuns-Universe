import { fileURLToPath } from 'node:url'

const path = relative => fileURLToPath(new URL(relative, import.meta.url)).replaceAll('\\', '/')
let walk

export async function loadWalk() {
  if (walk) return walk
  try {
    walk = await import('./walk-clear.mjs')
    return walk
  } catch {}
  const { build } = await import('vite')
  const input = path('../../src/navigation/walk.ts')
  const result = await build({
    configFile: false, logLevel: 'error',
    resolve: { alias: { 'three/addons': path('../node_modules/three/examples/jsm'), three: path('../node_modules/three/build/three.module.js') } },
    build: { write: false, minify: false, lib: { entry: input, formats: ['es'] } },
  })
  const chunk = [result].flat()[0].output.find(item => item.isEntry)
  walk = await import('data:text/javascript;base64,' + Buffer.from(chunk.code).toString('base64'))
  return walk
}

export function finitePose(pose) {
  return pose && ['x', 'y', 'z', 'yaw'].every(key => Number.isFinite(pose[key]))
}

export async function acceptPose(previous, pose, elapsed) {
  if (!finitePose(pose)) return false
  const { clear } = await loadWalk()
  const indoors = pose.z < -218 && pose.x > 12 && pose.x < 58 && pose.y > 23 && pose.y < 48
  if (!indoors && !clear(pose.x, pose.z)) return false
  if (!previous) return true
  const limit = 6.2 * Math.max(0.05, elapsed) + 1.2
  return Math.hypot(pose.x - previous.x, pose.z - previous.z) <= limit
}
