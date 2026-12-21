import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Split only the expensive opaque finishes. Group entire parts, never clip a
// triangle. Three tests each sphere against every camera (including reflections).
export function staticBatches(parts: T.BufferGeometry[]) {
  const vertices = parts.reduce((n, g) => n + g.attributes.position.count, 0)
  if (vertices < 60000) return [mergeGeometries(parts)]
  const cells = new Map<number, T.BufferGeometry[]>()
  for (const g of parts) {
    if (!g.boundingBox) g.computeBoundingBox()
    const c = g.boundingBox!.getCenter(new T.Vector3())
    const key =
      Math.floor(c.x / 8) +
      16 * Math.floor(c.z / 8) +
      256 * Math.floor(c.y / 4.15)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key)!.push(g)
  }
  const batches: T.BufferGeometry[] = []
  const small: T.BufferGeometry[] = []
  for (const cell of cells.values()) {
    const count = cell.reduce((n, g) => n + g.attributes.position.count, 0)
    if (count < 13500) small.push(...cell)
    else batches.push(mergeGeometries(cell))
  }
  if (small.length) batches.push(mergeGeometries(small))
  return batches
}

// Most of the flat-shaded trim is made of paired triangles. Share corners
// with the preceding triangle only when ALL attribute bits match. This
// preserves grain seams, sharp normals, pigment edges and submission order.
// Work only on completed, unpacked static meshes. Door offsets remain linear.
export function indexNeighbours(g: T.BufferGeometry) {
  const count = g.attributes.position.count
  if (g.index || count < 300) return
  const attrs = Object.values(g.attributes)
  if (
    !attrs.every(
      (a) => a instanceof T.BufferAttribute && a.array instanceof Float32Array,
    )
  )
    return
  const streams = attrs.map((a) => ({
    size: a.itemSize,
    bits: new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length),
  }))
  const index = count < 65535 ? new Uint16Array(count) : new Uint32Array(count)
  function same(i: number, j: number) {
    for (let s = 0; s < streams.length; s++) {
      const { bits, size } = streams[s]
      for (let k = 0; k < size; k++)
        if (bits[i * size + k] !== bits[j * size + k]) return false
    }
    return true
  }
  let used = 0
  for (let start = 0; start < count; start += 3) {
    for (let i = start; i < start + 3; i++) {
      let j = Math.max(0, start - 3)
      while (j < start && !same(i, j)) j++
      index[i] = j < start ? index[j] : used++
    }
  }
  const stride = streams.reduce((s, a) => s + a.size * 4, 0)
  if ((count - used) * stride <= index.byteLength) return
  for (const [s, name] of Object.keys(g.attributes).entries()) {
    const { bits, size } = streams[s]
    const data = new Uint32Array(used * size)
    let next = 0
    for (let i = 0; i < count; i++)
      if (index[i] === next) {
        for (let k = 0; k < size; k++)
          data[next * size + k] = bits[i * size + k]
        next++
      }
    g.setAttribute(
      name,
      new T.BufferAttribute(
        new Float32Array(data.buffer),
        size,
        g.attributes[name].normalized,
      ),
    )
  }
  g.setIndex(new T.BufferAttribute(index, 1))
}

// Unit normals fit signed normalized shorts. Never quantize positions, UVs,
// door transforms or any geometry belonging to the approved exterior.
export function compactNormals(g: T.BufferGeometry) {
  const n = g.attributes.normal
  if (!(n instanceof T.BufferAttribute) || !(n.array instanceof Float32Array))
    return
  const normal = new Int16Array(n.array.length)
  for (let i = 0; i < normal.length; i++) {
    const v = n.array[i]
    if (!(Math.abs(v) <= 1.00001)) return
    normal[i] = Math.round(v * 32767)
  }
  g.setAttribute('normal', new T.BufferAttribute(normal, 3, true))
}
