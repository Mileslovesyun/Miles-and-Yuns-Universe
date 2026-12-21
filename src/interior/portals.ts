import * as T from 'three'
import { roofVolumes } from './roof'
import { cut, prism, type Cutter } from './cut'

// Use the same pitched sections for the derivative and its inner skin.
// Recess residual faces by 4 mm so intersecting gables cannot show through.
function relief(volume: Cutter, pitchClearance=.004) {
  // Extra separation at the two overlapping study slopes prevents residual
  // slate edges from bleeding through. Leave wall and cap offsets unchanged.
  for (const p of volume.planes) {
    const inset=p[1] && (p[0] || p[2]) ? pitchClearance : .004
    p[3] += inset * Math.hypot(p[0], p[1], p[2])
  }
  volume.bounds.expandByScalar(0.004)
  return volume
}
// The spire flares below the dormers. Follow the tapered underside.
const west = prism(-9.65, 4.6, 4.2, 4.2, 15.15, 17.31, 0, 48)
for (const plane of west.planes.slice(2)) {
  const slope = (2.095 - 1.37) / 2.15
  plane[1] = slope
  plane[3] += 15.15 * slope
}
const roofs = roofVolumes().map(body => relief(body.volume, body.pitchClearance))
// Recess the buried west edge of the north hall where the slate of the
// residence meets its lining. Keep the walkable shell at the measured plane.
const northHall = roofs[0]
northHall.planes.find(([x,y]) => x === -1 && y === 0)![3] += .020
northHall.bounds.min.x -= .020
const voids: Cutter[] = [
  prism(1, -3.65, 15.96, 10.26, 0.001, 10.55),
  prism(-5.3, 0.3, 8.16, 10.76, 0.001, 9.8),
  prism(0, 1.2, 6.16, 12.16, 0.001, 11.98),
  prism(6.75, -0.1, 8.66, 9.76, 0.001, 10.36),
  // The blind arch backing above the north study wall grazes the inner
  // lining. Relieve only its buried portion, behind the exterior frame.
  prism(13.2, -8.555, 1.72, .19, 10.60, 12.20),
  prism(13.2, -2.85, 7.36, 11.46, 0.001, 10.15),
  prism(15.2, -1.55, 5.61, 6.51, 0.001, 10),
  prism(1.2, -8.05, 7.06, 7.81, 0.001, 11.5),
  prism(1.2, -11, 5.44, 5.44, 0.001, 3.9, 0, 12),
  prism(5.38, 4.91, 4.57, 4.57, 0.001, 8.68, Math.PI / 8, 8),
  prism(-9.65, 4.6, 4.42, 4.42, 0.001, 15.38, 0, 24),
  // Clear only the inward dormer backs above the final west turning arc.
  relief(west),
  prism(10.3, 4.4, 5.22, 5.22, 0.001, 15.17, 0, 24),
  ...roofs,
]
export class Portal {
  t = 0
  target = 0
  leaves: T.Group[] = []
  cutters: Cutter[] = []
  constructor(
    public id: string,
    public x: number,
    public y: number,
    public z: number,
    public width: number,
    public angle = 0,
    public height = 2.3,
    public depth = 1.06,
  ) {
    const main = id === 'D051',
      hatch = id === 'Dome'
    for (const sign of [-1, 1]) {
      const offset = (sign * width) / 4,
        c = Math.cos(angle),
        s = Math.sin(angle)
      const leaf = new T.Group()
      leaf.position.set(
        x + (sign * width * c) / 2,
        y,
        z - (sign * width * s) / 2,
      )
      leaf.name = id + (sign === 1 ? ' right' : ' left')
      this.leaves.push(leaf)
      this.cutters.push(
        prism(
          x + offset * c,
          z - offset * s,
          width / 2 + 0.0002,
          depth,
          y - (main ? 0.005 : 0.02),
          y + height,
          angle,
        ),
      )
    }
    if (hatch) this.width = 2.56
  }
  local(x: number, z: number) {
    const c = Math.cos(this.angle),
      s = Math.sin(this.angle)
    return [
      (x - this.x) * c - (z - this.z) * s,
      (x - this.x) * s + (z - this.z) * c,
    ]
  }
  // Outward axis v is positive. Bounds include the retained stone backing.
  // During animation reserve the whole sweep for both leaves.
  get insideLimit() {
    return this.id.startsWith('D1') ? 0.97 : this.id === 'B15' ? 0.71 : 0.69
  }
  blocks(u: number, v: number) {
    const x = Math.abs(u)
    const moving = this.t !== this.target
    if (this.id === 'D051') {
      if (moving) return x < 2.04 && v > -1.78 && v < 0.72
      if (this.t === 1) return x > 0.64 && x < 2.01 && v > -1.53 && v < 0.36
      return false // the fixed wall stop is also checked at the eight footprint samples
    }
    if (moving)
      return x < this.width + 0.35 && v > -this.insideLimit && v < 0.89
    const inner = this.id.startsWith('D1') ? 0.53 : this.id==='B15' ? 0.35 : 0.25
    if (this.t === 0)
      return x < this.width / 2 + 0.35 && v > -inner - 0.35 && v < 0.88
    // Rounded corners prevent an adjacent open north panel from catching
    // the capsule on the diagonal route through its neighbour.
    const dx = Math.max(0, this.width / 2 - x, x - this.width)
    const dz = Math.max(0, -inner - 0.08 - v, v - 0.45)
    return dx * dx + dz * dz < 0.351 ** 2
  }
  update(dt: number) {
    if (this.t === this.target) return false
    this.t +=
      Math.sign(this.target - this.t) *
      Math.min(dt * 1.45, Math.abs(this.t - this.target))
    const u = this.t * this.t * (3 - 2 * this.t)
    this.leaves.forEach((leaf, i) => {
      const sign = i === 0 ? -1 : 1
      if (this.id === 'D051') leaf.rotation.y = (-sign * u * Math.PI) / 2
      else {
        const d = ((sign * this.width) / 2) * (1 + u)
        leaf.position.x = this.x + d * Math.cos(this.angle)
        leaf.position.z = this.z - d * Math.sin(this.angle)
        if (this.id === 'Dome')
          leaf.position.y = this.y - 0.23 * Math.min(1, u * 8)
        else {
          leaf.position.x -= 0.08 * Math.sin(this.angle) * Math.min(1, u * 5)
          leaf.position.z -= 0.08 * Math.cos(this.angle) * Math.min(1, u * 5)
        }
      }
    })
    return true
  }
}
export function makePortals() {
  return [
    new Portal('D051', -5, 0.035, 6.205, 2.338, 0, 2.047, 1.5),
    new Portal('W087', 14.76, 0.32, 3, 1.18),
    new Portal('Dome', 10.3, 15.17, 4.4, 2.56, 0, 0.385, 2.56),
    ...[-1, 0, 1].map(
      (i) =>
        new Portal(
          'D' + (106 - i),
          1.2 + 1.66005 * i,
          0,
          i ? -13.42649 : -13.94,
          1.04,
          Math.PI - 0.6 * i,
        ),
    ),
    new Portal('B15', 1.2, 4.32, -12.08, 1.16, Math.PI),
    new Portal('B18', 0, 4.175, 7.41, 2.34),
    new Portal('B20', 0, 8.815, 7.41, 2.34),
    new Portal('B19', 3.2, 8.82, 5.75, 1.24, Math.PI / 2),
    new Portal('B25', -9.65, 8.215, 6.98, 1.02),
    new Portal('B27', 10.3, 6.275, 7.19, 1.16),
  ]
}
export function carve(
  g: T.BufferGeometry,
  material: T.Material,
  portals: Portal[],
) {
  for (const volume of voids) {
    if (!g.attributes.position.count) break
    g = cut(g, volume).rest
  }
  for (const door of portals) {
    for (const [i, volume] of door.cutters.entries()) {
      if (!g.attributes.position.count) break
      const { rest, part } = cut(g, volume, true)
      g = rest
      if (!part) continue
      const leaf = door.leaves[i]
      const mesh = new T.Mesh(part, material)
      mesh.position.copy(leaf.position).negate()
      mesh.castShadow = mesh.receiveShadow = true
      leaf.add(mesh)
    }
  }
  return g
}
