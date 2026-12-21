import * as T from 'three'
export type Buffers = Record<string, { values: Float32Array; size: number }>
export function pack(g: T.BufferGeometry): Buffers {
  return Object.fromEntries(
    Object.entries(g.attributes).map(([name, a]) => [
      name,
      { values: a.array as Float32Array, size: a.itemSize },
    ]),
  )
}
export function unpack(data: Buffers) {
  const g = new T.BufferGeometry()
  for (const [name, a] of Object.entries(data))
    g.setAttribute(name, new T.BufferAttribute(a.values, a.size))
  return g
}
export type Piece = { id: string; side: number; geometry: Buffers }
export type Result = { rest: Buffers; pieces: Piece[] }

export type FurnitureBatch = {
  surface: import('./finishes').Finish | 'accents' | 'pattern' | 'wick'
  geometry: Buffers
}
