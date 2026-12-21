import * as T from 'three'
import { prism, type Cutter } from './cut'

type Surface = { shell: T.BufferGeometry; volume: Cutter; pitchClearance?: number }
type Point = [number, number]

// Measured eaves inset 300 mm. Extend the wall lining from the first-storey
// soffit, independently of the split floor decks and their stair openings.
export const base = 7.11

function gable(
  x: number,
  z: number,
  width: number,
  depth: number,
  axis: 'x' | 'z',
  eave: number,
  ridge: number,
  cap: number,
  pitchClearance = .004,
): Surface {
  const across = axis === 'x'
  const half = (across ? width : depth) / 2
  const length = across ? depth : width
  const pitch = (ridge - eave) / half
  const lip = (ridge - cap) / pitch
  const profile = [
    [-half, base - 0.05],
    [half, base - 0.05],
    [half, eave],
    [lip, cap],
    [-lip, cap],
    [-half, eave],
  ].map(([s, y]) => new T.Vector2(s, y))
  const shell = new T.ExtrudeGeometry(new T.Shape(profile), {
    depth: length,
    bevelEnabled: false,
  }).translate(0, 0, -length / 2)
  if (!across) shell.rotateY(Math.PI / 2)
  shell.translate(x, 0, z)
  const volume = prism(x, z, width, depth, base - 0.05, cap)
  for (const slope of [-pitch, pitch]) {
    const a = across ? slope : 0
    const c = across ? 0 : slope
    volume.planes.push([a, 1, c, ridge + a * x + c * z])
  }
  return { shell, volume, pitchClearance }
}

// The garden bay's eight sides are not a regular octagon. Use their actual
// plan at slab 19 and union it with the gallery below the balcony slab.
function gardenBay(): Surface {
  const ring: Point[] = [
    [5.38, 2.328],
    [6.913, 3.065],
    [7.57, 4.91],
    [6.913, 6.755],
    [5.38, 7.492],
    [3.847, 6.755],
    [3.19, 4.91],
    [3.847, 3.065],
  ]
  const volume = prism(5.38, 4.91, 4.4, 5.18, base - 0.05, 8.52)
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    volume.planes.push([v - z, 0, x - u, x * v - z * u])
  })
  const shape = new T.Shape(ring.map(([x, z]) => new T.Vector2(x, -z)))
  const shell = new T.ExtrudeGeometry(shape, {
    depth: 8.52 - base + 0.05,
    bevelEnabled: false,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, base - 0.05, 0)
  return { shell, volume }
}

export function roofVolumes() {
  return [
    gable(1, -3.65, 15.6, 9.9, 'z', 10.45, 15.15, 14.92),
    gable(-5.3, 0.3, 7.8, 10.4, 'z', 9.74, 14.25, 12.12),
    gable(0, 1.2, 5.8, 11.8, 'x', 11.91, 18.07, 15.84),
    gable(6.75, -0.1, 8.3, 9.4, 'z', 10.32, 14.7, 12.1),
    gable(13.2, -2.85, 7, 11.1, 'x', 10.12, 14.25, 11.56, .024),
    gable(15.2, -1.55, 5.25, 6.15, 'z', 9.98, 14.12, 11.35, .024),
    gable(1.2, -8.05, 6.7, 7.45, 'x', 11.46, 17.58, 15.72),
    gardenBay(),
  ]
}
