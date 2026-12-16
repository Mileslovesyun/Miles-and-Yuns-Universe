import { obstacles } from '../world/layout'
import {
  approachSection,
  roadStart,
  bridgeStart,
  terraceStart,
} from '../world/approach'
import { terraceClear, terraceLevel } from './terrace'

export function groundLevel(x: number, z: number) {
  if (-z >= terraceStart) return terraceLevel(x, z)
  if (-z >= roadStart) return approachSection(z).y
  return 0
}

export function clear(x: number, z: number) {
  if (-z >= terraceStart) return terraceClear(x, z)
  if (-z >= roadStart) {
    const section = approachSection(z)
    const margin = -z >= bridgeStart ? 0.75 : 0.35
    return Math.abs(x - section.x) <= section.halfWidth - margin
  }
  if (Math.abs(x) > 20 || z > 44 || (Math.abs(z) > 20 && Math.abs(x) > 4))
    return false
  return !obstacles.some((o) => {
    const dx = Math.abs(x - o.x),
      dz = Math.abs(z - o.z)
    return o.round
      ? Math.hypot(dx, dz) < o.w / 2 + 0.35
      : dx < o.w / 2 + 0.35 && dz < o.d / 2 + 0.35
  })
}
export function move(p: { x: number; z: number }, dx: number, dz: number) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.15)
  for (let i = 0; i < steps; i++) {
    if (clear(p.x + dx / steps, p.z)) p.x += dx / steps
    if (clear(p.x, p.z + dz / steps)) p.z += dz / steps
  }
}
