import { nearbyAction } from './actions'
import { blockedByFurniture } from './layout'
import { nearWindow } from './reveals'
import { obstructed } from './suites'
import type { Vector3 } from 'three'
import plates from './plates.json'
import { identify, contains as inside, roomGraph } from './graph'
import { makePortals, type Portal } from './portals'
import { clear, groundLevel } from '../navigation/walk'

export type Wall = [number, number, number, number, number, number]
export type Step = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
]
export const steps: Step[] = []
function run(
  x: number,
  z: number,
  y: number,
  dx: number,
  dz: number,
  rise: number,
  count: number,
  width: number,
) {
  const d = Math.hypot(dx, dz)
  for (let k = 0; k < count; k++) {
    const u = (k + 0.5) / count
    steps.push([
      x + dx * u,
      z + dz * u,
      y + (rise * (k + 1)) / count,
      dx ? d / count : width,
      dx ? width : d / count,
      0,
      y + rise * u,
      rise / count,
    ])
  }
}
for (const [y, rise, n, length] of [
  [0, 4.15, 12, 3.08],
  [4.15, 4.65, 13, 3.36],
]) {
  const x = -2.28
  run(x, -1.1, y, length, 0, rise / 2, n, 1.86)
  steps.push([
    x + length + (4.68 - length) / 2,
    -2.1,
    y + rise / 2,
    4.68 - length,
    3.86,
    0,
    y + rise / 2,
    0,
  ])
  run(x + length, -3.1, y + rise / 2, -length, 0, rise / 2, n, 1.86)
}
run(-3.43, 0.65, 8.8, 0, 2.24, -1.5, 9, 1.1)
run(0, 5.37, 8.8, 0, -5.67, 3.7, 22, 1.1)
run(14.76, 2.46, 0, 0, 0.53, 0.32, 2, 1.12)
export const towers = [
  { x: -9.65, z: 4.6, levels: [0, 4.15, 8.19, 12.5, 15.37] },
  { x: 10.3, z: 4.4, levels: [0, 4.15, 6.28, 10.85, 12.5, 15.5275] },
]
export const spirals: {
  x: number
  z: number
  a: number
  y: number
  base: number
}[] = []
for (const { x, z, levels } of towers) {
  let a = 0
  for (let i = 1; i < levels.length; i++) {
    const base = levels[i - 1],
      rise = levels[i] - base,
      n = Math.ceil(rise / 0.18)
    for (let j = 0; j < n; j++) {
      spirals.push({
        x,
        z,
        a,
        y: base + (rise * (j + 1)) / n,
        base: base + (rise * j) / n,
      })
      a += Math.PI / 8
    }
  }
  // Three level sectors after the last riser provide a full turning arc.
  // Leave the earlier flight below the landing clear.
  const y = levels[levels.length - 1]
  for (let i = 0; i < 3; i++, a += Math.PI / 8)
    spirals.push({ x, z, a, y, base: y })
}
// Segmented partitions end at measured thresholds. The same segments block movement.
export const walls: Wall[] = []
export type Passage = {
  x: number, z: number, y: number, top: number, width: number, alongX: boolean
}
export const passages: Passage[] = []
function split(
  y: number,
  top: number,
  x: number,
  z: number,
  end: number,
  gap: number,
  alongX: boolean,
  w = 1.54,
) {
  // Only paired jambs can support a pointed head. Leave the open end
  // of the dressing-room partition untouched.
  if (gap - w / 2 - (alongX ? x : z) >= 0.22 && end - gap - w / 2 >= 0.22)
    passages.push({ x: alongX ? gap : x, z: alongX ? z : gap, y, top, width: w, alongX })
  for (const [a, b] of [
    [alongX ? x : z, gap - w / 2],
    [gap + w / 2, end],
  ]) {
    if (b - a > 0.05)
      walls.push(alongX ? [a, z, b, z, y, top] : [x, a, x, b, y, top])
  }
}
split(0, 3.93, -2.85, 0.15, 5.45, 2.4, false, 2)
split(0, 3.93, 2.85, 0.18, 4.52, 2.2, false, 1.9)
split(0, 3.93, 9.9, -7.98, 1, -2.4, false)
split(0, 3.93, 2.8, -3.2, 8.15, 5.7, true, 2)
split(4.15, 7.08, -2.75, 0.3, 5.45, 2.25, false)
split(4.15, 8.58, -2.75, 0.3, 2.75, -1.44, true)
split(4.15, 7.08, -9.16, 0.34, -5.5, -5.99, true)
split(4.15, 7.08, -2.1, -8.3, 4.45, 1.2, true)
split(4.15, 7.08, -2.1, -5.08, 4.48, 1.2, true)
split(4.15, 7.08, 11.5, -5.9, 1.38, -2, false)
// This recess faces the 1.5 m split, not a level crossing.
export const libraryNiche = { x: 1, z: -4.8, y: 7.3, width: 1.54, top: 10, left: -2.14, right: 4.46 }
split(libraryNiche.y, libraryNiche.top, libraryNiche.left, libraryNiche.z, libraryNiche.right, libraryNiche.x, true, libraryNiche.width)
split(7.3, 10, 11, -7.81, -0.9, -3, false)
split(7.3, 9.76, -4.3, -4.7, 1.4, -2, false)
// West-facing opening at the final three sectors of the rotunda stair.
export const landing = {
  x: 9.36,
  z: 3.955,
  width: 0.74,
  depth: 1.19,
  y: 15.5275,
}
export const guardSegments = [
  [9.02, 3.12, 11.58, 3.12],
  [9.02, 5.68, 11.58, 5.68],
  [11.58, 3.12, 11.58, 5.68],
  [9.02, 3.12, 9.02, 3.36],
  [9.02, 4.6, 9.02, 5.68],
]
// Each segment follows a walkable edge in XYZ. Geometry and collision share it.
type Edge = [number, number, number, number, number, number]
export const rails: Edge[] = []
for (const [y, h, run] of [
  [0, 4.15, 3.08],
  [4.15, 4.65, 3.36],
]) {
  const end = -2.28 + run
  const mid = y + h / 2
  for (const [z, start] of [
    [-1.1, y],
    [-3.1, y + h],
  ]) {
    for (const s of [-1, 1])
      rails.push([-2.28, start, z + s * 0.94, end, mid, z + s * 0.94])
  }
  for (const z of [-4.04, -0.16]) {
    rails.push([end, mid, z, 2.37, mid, z], [-2.28, y + h, z, 2.37, y + h, z])
  }
  for (const high of [mid, y + h])
    rails.push([2.37, high, -4.04, 2.37, high, -0.16])
}
rails.push([-2.28, 8.8, -2.04, -2.28, 8.8, -0.16])
// The central deck stands 1.5 m above the side wings.
rails.push(
  [-4.04, 8.8, 0.65, -4.04, 8.8, -4.39],
  [-4.04, 8.8, -4.39, 3.04, 8.8, -4.39],
  [3.04, 8.8, -4.39, 3.04, 8.8, 4.6],
)
for (const x of [-0.55, 0.55]) {
  rails.push([x, 8.8, 5.37, x, 12.5, -0.3], [x, 12.5, 5.37, x, 12.5, -0.3])
}
rails.push([-0.55, 12.5, 5.37, 0.55, 12.5, 5.37])
for (const x of [-3.98, -2.88]) rails.push([x, 8.65, 0.87, x, 7.3, 2.89])
// The west stair ends on a partial arc under the spire.
const end = (90 * Math.PI) / 8
rails.push([
  -0.18 * Math.SQRT1_2 - 9.65,
  15.37,
  4.6 - 0.18 * Math.SQRT1_2,
  -9.65 + 1.28 * Math.sin(end),
  15.37,
  4.6 + 1.28 * Math.cos(end),
])
const balconies = [
  [-1.44, 7.18, 1.44, 8.38, 4.175],
  [-2.22, 7.18, 2.22, 8.39, 8.815],
  [3, 4.72, 6.15, 7.74, 8.82],
  [-0.32, -13.52, 2.81, -11.64, 4.32],
  [-10.73, 6.57, -8.57, 7.95, 8.215],
  [9.21, 6.59, 11.39, 8.02, 6.275],
]
export class Residence {
  readonly action = nearbyAction
  doors = makePortals()
  ready = false
  setAssembly?: (open: boolean) => void
  readonly graph = roomGraph
  room = ''
  floor = ''
  enclosed = false
  reset() {
    this.floor = this.room = ''
    this.enclosed = false
    for (const door of this.doors) {
      door.target = 0
      door.update(1)
    }
    this.setAssembly?.(false)
  }
  near(p: Vector3) {
    if (!this.ready) return
    const x = p.x - 35,
      z = p.z + 245,
      y = p.y - 26.65
    return this.doors.find((d) => {
      if (d.t !== d.target) return false
      const [a, b] = d.local(x, z)
      if (d.id === 'Dome') {
        const edge = Math.max(Math.abs(a), Math.abs(b))
        return (
          Math.hypot(a, b) < 2.35 &&
          ((y > 12.8 && y < 13.35) || (y > 15.5 && edge > 1.66))
        )
      }
      if (Math.abs(d.y - y) > 0.55 || Math.abs(a) > d.width / 2 + 0.22)
        return false
      // The whole footprint must still have support after the leaves close.
      // Narrow balconies may only permit operation from the room side.
      if (d.target === 1 && this.valid(x, z, y, d) === undefined) return false
      if (d.id === 'D051')
        return (b >= 0.78 && b < 1.7) || (b <= -1.78 && b > -2.45)
      return (
        Math.abs(a) < d.width / 2 - 0.35 &&
        (b <= -d.insideLimit || b >= 0.89) &&
        Math.abs(b) < 1.7
      )
    })
  }
  trigger(p: Vector3) {
    const d = this.near(p)
    if (!d) return
    d.target = 1 - d.target
  }
  tick(dt: number) {
    let dirty = false
    for (const d of this.doors) if (d.update(dt)) dirty = true
    if (dirty)
      this.setAssembly?.(this.enclosed || this.doors.some((d) => d.t > 0))
    return dirty
  }
  // Return support nearest the previous foot plane, never the top of the stack.
  support(x: number, z: number, y: number, edge = false, closing?: Portal) {
    let best = Infinity
    const add = (h: number) => {
      if (Math.abs(h - y) < Math.abs(best - y)) best = h
    }
    if (y < 0.4 && clear(x + 35, z - 245))
      add(groundLevel(x + 35, z - 245) - 25)
    for (const d of this.doors) {
      if (d.id === 'Dome' || Math.abs(d.y - y) > 0.5) continue
      const [u, v] = d.local(x, z)
      // Test the surrounding wall as well as the opening, including deck overlaps.
      const span: Record<string, number> = {
        B15: 3.6,
        B18: 2.1,
        B20: 2.8,
        B19: 1.75,
        B25: 1.65,
        B27: 1.65,
        W087: 2.25,
      }
      if (
        Math.abs(v) < 0.19 &&
        Math.abs(u) >= d.width / 2 &&
        Math.abs(u) < (span[d.id] ?? d.width / 2 + 0.25)
      )
        return Infinity
      if (Math.abs(u) > d.width / 2) continue
      // The short north paths join the permanent promenade regardless of
      // the door state. Only the opening itself moves with the panels.
      if (d.id.startsWith('D1') && v >= 0.36 && v < 2.7) add(d.y)
      if (d === closing || d.t !== 1 || d.target === 0) {
        if (Math.abs(v) < (d.id === 'D051' ? 0.54 : 0.36)) return Infinity
      } else if (Math.abs(v) < 0.83) {
        add(d.id === 'W087' && z < 3 ? (z < 2.46 ? 0 : 0.16) : d.y)
      }
    }
    for (const [a, b, c, d, h] of balconies)
      if (x > a && x < c && z > b && z < d) add(h)
    for (const f of plates) {
      if (Math.abs(f.level - y) > 0.45) continue
      if (
        f.level === 4.15 &&
        z <= -11.58 &&
        Math.abs(x - 1.2) < 0.58 &&
        this.doors.find((d) => d.id === 'B15')!.t === 1
      )
        continue
      if (f.level === 0 && Math.abs(x - 14.76) < 0.64 && z > 2.46) continue
      if (
        f.level === 0 &&
        Math.abs(x + 5) < 1.24 &&
        z > 5.5 &&
        this.doors[0].t < 1
      )
        continue
      if (f.geometry.some((g) => inside(x, z, g))) add(f.level)
    }
    if (y < 0.8 && plates[0].rooms['07']?.some((g) => inside(x, z, g)))
      add(0.32)
    let tread = -Infinity
    for (const [u, v, h, w, d] of steps)
      if (
        Math.abs(x - u) <= w / 2 + 0.002501 &&
        Math.abs(z - v) <= d / 2 + 0.002501
      ) {
        if (h > y + (edge ? 0.46 : 0.19) && h < y + 1.95) return Infinity
        if (Math.abs(h - y) < (edge ? 0.46 : 0.185)) tread = Math.max(tread, h)
      }
    if (tread !== -Infinity) best = tread
    for (const t of towers) {
      const r = Math.hypot(x - t.x, z - t.z)
      if (r > 2.5) continue
      if (t.x > 0 && r < 2.37 && y > 15) {
        const hatch = this.doors[2]
        if (
          hatch.t === 1 &&
          Math.abs(x - landing.x) <= landing.width / 2 &&
          Math.abs(z - landing.z) <= landing.depth / 2
        )
          add(landing.y)
        if (
          hatch.t === 0 ||
          Math.max(Math.abs(x - t.x), Math.abs(z - t.z)) > 1.28
        )
          add(15.5275)
      }
      if (r > 1.31) continue
      if (r < 0.2 && !(t.x > 0 && y > 15.5 && this.doors[2].t === 0))
        return Infinity
      if (y < (edge ? 0.46 : 0.2)) add(0)
      const a = Math.atan2(x - t.x, z - t.z)
      for (const q of spirals) {
        if (
          q.x !== t.x ||
          Math.cos(a - q.a - Math.PI / 16) < Math.cos(Math.PI / 16 + 0.00001)
        )
          continue
        if (q.y > y + (edge ? 0.46 : 0.19) && q.y < y + 1.93) return Infinity
        if (
          q.y > 13.36 &&
          t.x > 0 &&
          (this.doors[2].t !== 1 || this.doors[2].target === 0)
        )
          continue
        if (Math.abs(y - q.y) < (edge ? 0.46 : 0.185)) best = q.y
      }
    }
    return best
  }
  valid(x: number, z: number, y: number, closing?: Portal) {
    const h = this.support(x, z, y, false, closing)
    if (blockedByFurniture(x,z,h) || obstructed(x,z,h) || nearWindow(x,z,h)) return
    // Point samples around the foot can straddle the narrow spindle.
    if (h < 15.34) {
      for (const t of towers) {
        if (Math.hypot(x - t.x, z - t.z) < 0.53) return
      }
    }
    if (!Number.isFinite(h) || Math.abs(h - y) > 0.185) return
    for (const door of this.doors) {
      if (door.id === 'Dome' || Math.abs(h - door.y) > 0.55) continue
      const [u, v] = door.local(x, z)
      if (door.blocks(u, v)) return
    }
    const hatch = this.doors[2]
    if (h > 15.48 && hatch.t > 0) {
      if (
        hatch.t !== 1 &&
        Math.max(Math.abs(x - 10.3), Math.abs(z - 4.4)) < 1.68
      )
        return
      for (const [a, b, c, d] of guardSegments) {
        if (
          Math.hypot(
            x - Math.max(a, Math.min(x, c)),
            z - Math.max(b, Math.min(z, d)),
          ) < 0.38
        )
          return
      }
    }
    for (const [a, lo, b, c, hi, d] of rails) {
      if (h >= Math.max(lo, hi) + 1.04 || h + 1.8 < Math.min(lo, hi)) continue
      const dx = c - a,
        dz = d - b
      const t = Math.max(
        0,
        Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)),
      )
      const y0 = lo + (hi - lo) * t
      if (
        h < y0 + 1.04 &&
        h + 1.8 > y0 &&
        Math.hypot(x - a - t * dx, z - b - t * dz) < 0.407
      )
        return
    }
    if (h < 3.92 && Math.hypot(Math.max(0, Math.abs(x + 9.106) - .06),
      Math.max(0, Math.abs(z + 1.18) - 3.6)) < .35) return
    // Sweep the player disc against the projecting plinths, including corners.
    for (const p of passages) {
      if (h >= p.top || h + 1.8 <= p.y) continue
      const u = Math.abs(p.alongX ? x - p.x : z - p.z)
      const v = Math.abs(p.alongX ? z - p.z : x - p.x)
      const du = Math.max(0, Math.abs(u - p.width / 2 - 0.092) - 0.09)
      if (Math.hypot(du, Math.max(0, v - 0.128)) < 0.35) return
      if (p.x === libraryNiche.x && p.z === libraryNiche.z &&
          Math.hypot(Math.max(0, u - p.width / 2), Math.max(0, v - 0.28)) < 0.35)
        return
    }
    for (const [a, b, c, d, low, top] of walls) {
      if (h >= top || h + 1.8 <= low) continue
      if (
        Math.hypot(
          x - Math.max(a, Math.min(x, c)),
          z - Math.max(b, Math.min(z, d)),
        ) < 0.42
      )
        return
    }
    for (let k = 0; k < 8; k++) {
      const v = this.support(
        x + 0.35 * Math.cos((k * Math.PI) / 4),
        z + 0.35 * Math.sin((k * Math.PI) / 4),
        h,
        true,
        closing,
      )
      if (Math.abs(h - v) > 0.45) return
    }
    return h
  }
  travel(p: Vector3, dx: number, dz: number) {
    if (!this.ready || p.z > -230 || p.z < -264 || p.x < 21 || p.x > 58)
      return false
    let x = p.x - 35,
      z = p.z + 245,
      y = p.y - 26.65
    if (clear(p.x, p.z) && z > 8.1 && Math.abs(z - 8.1) > Math.hypot(dx, dz))
      return false
    if (clear(p.x, p.z) && z < -15.6 && Math.abs(z + 15.6) > Math.hypot(dx, dz))
      return false
    if (clear(p.x, p.z) && Math.abs(x + 5) > 1.7 && z > 0) return false
    const n = Math.ceil(Math.hypot(dx, dz) / 0.055)
    // Follow the actual segment through oblique thresholds and tight turning
    // arcs. Only resolve the axes separately when the segment is blocked.
    const advance = (a: number, b: number) => {
      const h = this.valid(x + a, z + b, y)
      if (h !== undefined) {
        for (const door of this.doors) {
          if (door.t !== 1) continue
          if (door.id === 'Dome') {
            if (y >= 15.5 !== h >= 15.5) this.enclosed = h < 15.5
          } else if (Math.abs(h - door.y) < 0.55) {
            const [u, v] = door.local(x, z),
              [, next] = door.local(x + a, z + b)
            if (Math.abs(u) < door.width / 2 && v < 0 !== next < 0)
              this.enclosed = next < 0
          }
        }
        x += a
        z += b
        y = h
        return true
      }
      return false
    }
    for (let i = 0; i < n; i++) {
      if (!advance(dx / n, dz / n) && dx && dz) {
        advance(dx / n, 0)
        advance(0, dz / n)
      }
    }
    p.set(35 + x, 26.65 + y, z - 245)
    const current = identify(x, z, y)
    this.room = current.room
    this.floor = current.floor
    return true
  }
  identify(x: number, z: number, y: number) {
    return identify(x, z, y).room
  }
}
export const house = new Residence()
