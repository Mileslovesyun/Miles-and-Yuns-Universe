import * as T from 'three'

// Intersect triangles with convex architectural voids. Keep UVs, colours and normals
// on both sides of each cut, including the movable section of a facade.
type Plane = [number, number, number, number]
type Vertex = number[]
export type Cutter = { bounds: T.Box3; planes: Plane[] }
export function prism(
  x: number,
  z: number,
  w: number,
  d: number,
  b: number,
  t: number,
  angle = 0,
  sides = 4,
): Cutter {
  const planes: Plane[] = [
    [0, 1, 0, t],
    [0, -1, 0, -b],
  ]
  const points: T.Vector3[] = []
  for (let i = 0; i < sides; i++) {
    const theta = (2 * Math.PI * i) / sides - angle
    const c = Math.cos(theta),
      s = Math.sin(theta)
    const r = sides === 4 && i % 2 ? d / 2 : w / 2
    planes.push([c, 0, s, r + c * x + s * z])
    const a =
      sides === 4
        ? (w / 2) * (i < 2 ? 1 : -1)
        : ((w / 2) * Math.cos(theta)) / Math.cos(Math.PI / sides)
    const q =
      sides === 4
        ? (d / 2) * (i === 0 || i === 3 ? 1 : -1)
        : ((d / 2) * Math.sin(theta)) / Math.cos(Math.PI / sides)
    points.push(
      new T.Vector3(a, b, q)
        .applyAxisAngle(new T.Vector3(0, 1, 0), sides === 4 ? angle : 0)
        .add(new T.Vector3(x, 0, z)),
    )
  }
  const bounds = new T.Box3().setFromPoints(points)
  bounds.max.y = t
  return { bounds: bounds.expandByScalar(0.00001), planes }
}
export function cut(g: T.BufferGeometry, volume: Cutter, save = false) {
  if (!g.boundingBox) g.computeBoundingBox()
  if (!g.boundingBox!.intersectsBox(volume.bounds))
    return { rest: g, part: null }
  const attrs = Object.entries(g.attributes).sort(
    ([a], [b]) => Number(b === 'position') - Number(a === 'position'),
  )
  const pos = g.attributes.position
  if (g.index || attrs[0][0] !== 'position')
    throw Error('Expected nonindexed positions first')
  const outside: number[] = [],
    inside: number[] = [],
    untouched = new Uint32Array(pos.count / 3)
  let untouchedCount = 0
  const { min, max } = volume.bounds
  let changed = false
  function emit(poly: Vertex[], dest: number[]) {
    for (let i = 2; i < poly.length; i++)
      dest.push(...poly[0], ...poly[i - 1], ...poly[i])
  }

  function read(j: number) {
    const v: Vertex = []
    for (const [, a] of attrs)
      for (let k = 0; k < a.itemSize; k++) v.push(a.getComponent(j, k))
    return v
  }

  for (let i = 0; i < pos.count; i += 3) {
    if (
      Math.max(pos.getX(i), pos.getX(i + 1), pos.getX(i + 2)) < min.x ||
      Math.min(pos.getX(i), pos.getX(i + 1), pos.getX(i + 2)) > max.x ||
      Math.max(pos.getY(i), pos.getY(i + 1), pos.getY(i + 2)) < min.y ||
      Math.min(pos.getY(i), pos.getY(i + 1), pos.getY(i + 2)) > max.y ||
      Math.max(pos.getZ(i), pos.getZ(i + 1), pos.getZ(i + 2)) < min.z ||
      Math.min(pos.getZ(i), pos.getZ(i + 1), pos.getZ(i + 2)) > max.z
    ) {
      untouched[untouchedCount++] = i
      continue
    }
    let poly = [read(i), read(i + 1), read(i + 2)]

    for (const [x, y, z, d] of volume.planes) {
      const dist = poly.map((p) => p[0] * x + p[1] * y + p[2] * z - d)
      if (dist.every((t) => t <= 0)) continue
      if (dist.every((t) => t > 0)) {
        emit(poly, outside)
        poly = []
        break
      }
      changed = true
      const a: Vertex[] = [],
        b: Vertex[] = []
      for (let j = 0; j < poly.length; j++) {
        const k = (j + 1) % poly.length,
          f = dist[j],
          h = dist[k]
        ;(f <= 0 ? a : b).push(poly[j])
        if (f <= 0 !== h <= 0) {
          const point = poly[j].map(
            (value, m) => value + ((poly[k][m] - value) * f) / (f - h),
          )
          a.push(point)
          b.push(point)
        }
      }
      emit(b, outside)
      poly = a
    }
    if (poly.length) {
      changed = true
      if (save) emit(poly, inside)
    }
  }
  function build(data: number[]) {
    const result = new T.BufferGeometry()
    let start = 0
    const stride = attrs.reduce((total, [, a]) => total + a.itemSize, 0)
    for (const [name, a] of attrs) {
      const values = new Float32Array(
        (data.length / stride + (data === outside ? untouchedCount * 3 : 0)) *
          a.itemSize,
      )
      let n = 0
      if (data === outside)
        for (let nFace = 0; nFace < untouchedCount; nFace++) {
          const j = untouched[nFace]
          const first = j * a.itemSize
          for (let k = 0; k < 3 * a.itemSize; k++)
            values[n++] = a.array[first + k]
        }
      for (let i = start; i < data.length; i += stride)
        for (let k = 0; k < a.itemSize; k++) values[n++] = data[i + k]
      result.setAttribute(name, new T.BufferAttribute(values, a.itemSize))
      start += a.itemSize
    }
    return result
  }
  return {
    rest: changed ? build(outside) : g,
    part: inside.length ? build(inside) : null,
  }
}
