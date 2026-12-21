import * as T from 'three'

// Pixel rectangles on the original textile sheet. UVs are authored on the
// piece before its final rotation, so cloth can bend without sliding.
const panels = {
  rug: [0, 0, 660, 460],
  valley: [664, 0, 360, 276],
  heavens: [664, 280, 360, 180],
  indigo: [0, 464, 400, 304],
  wine: [404, 464, 304, 304],
  mat: [712, 464, 156, 304],
  tracery: [872, 464, 152, 304],
}
export type Pattern = keyof typeof panels
export function panel(
  key: Pattern,
  w: number,
  h: number,
  fold?: (p: T.Vector3, u: number, v: number) => void,
  cols = 1,
  rows = 1,
) {
  const g = new T.PlaneGeometry(w, h, cols, rows)
  const { uv, position } = g.attributes
  const point = new T.Vector3()
  const [x, y, width, height] = panels[key]
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    if (fold) {
      point.fromBufferAttribute(position, i)
      fold(point, u, v)
      position.setXYZ(i, point.x, point.y, point.z)
    }
    uv.setXY(
      i,
      (x + 3 + u * (width - 6)) / 1024,
      1 - (y + 3 + (1 - v) * (height - 6)) / 768,
    )
  }
  return g
}
export async function loadPatterns() {
  const map = await new T.TextureLoader().loadAsync(
    '/assets/residence/patterns.jpg',
  )
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshStandardMaterial({
    name: 'Residence • embroidered panels',
    map,
    roughness: 0.81,
    fog: false,
    side: T.DoubleSide,
  })
  material.addEventListener('dispose', () => map.dispose())
  return material
}

// Curved open vessels, turned brass and mouldings. The outline follows
// radius, height pairs from the outside edge back down the inner face.
export function turned(points: [number, number][], steps = 12) {
  return new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    steps,
  )
}
export function star(radius: number, points = 8) {
  const shape = new T.Shape()
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? radius * 0.41 : radius
    const a = (i * Math.PI) / points
    const x = r * Math.sin(a),
      y = r * Math.cos(a)
    if (i) shape.lineTo(x, y)
    else shape.moveTo(x, y)
  }
  shape.closePath()
  return new T.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false })
}

// A cut bough edge, lifted and staggered at the tips. The upper tier
// overlaps this one so the trunk stays covered from every walking angle.
export function bough(r: number, h: number, tier: number) {
  const positions: number[] = []
  const point = (i: number, ring: number) => {
    const a = (i * Math.PI) / 20 + tier * 1.37
    const t = Math.cos(a * 13 + tier)
    const radius =
      ring === 0
        ? r * (i % 2 ? 0.83 : 0.965 + 0.032 * t)
        : ring === 1
          ? r * 0.715
          : 0.009
    return [
      radius * Math.sin(a),
      h *
        (ring === 0
          ? i % 2
            ? 0.125
            : 0.045 + 0.038 * t
          : ring === 1
            ? 0.32
            : 1),
      radius * Math.cos(a),
    ]
  }
  for (let i = 0; i < 40; i++) {
    for (let j = 0; j < 2; j++) {
      const a = point(i, j),
        b = point(i + 1, j),
        c = point(i, j + 1),
        d = point(i + 1, j + 1)
      positions.push(...a, ...b, ...c, ...c, ...b, ...d)
    }
    positions.push(...point(i + 1, 0), ...point(i, 0), 0, 0.035 * h, 0)
  }
  return new T.BufferGeometry().setAttribute(
    'position',
    new T.Float32BufferAttribute(positions, 3),
  )
}
