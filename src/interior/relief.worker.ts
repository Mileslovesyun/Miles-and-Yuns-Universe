import * as T from 'three'
import { carve, makePortals } from './portals'
import { pack, unpack, type Buffers, type Piece } from './transfer'
import { prepareFurniture } from './furniture'
const mat = new T.MeshBasicMaterial()
self.onmessage = ({ data }: { data: Buffers | 'furniture' }) => {
  if (data === 'furniture') {
    const batches = prepareFurniture()
    const transfer = batches.flatMap(({ geometry }) =>
      Object.values(geometry).map((a) => a.values.buffer),
    )
    self.postMessage(batches, { transfer })
    return
  }
  const doors = makePortals()
  const source = unpack(data)
  const g = carve(source, mat, doors)
  if (g === source) {
    self.postMessage(null)
    return
  }
  const pieces: Piece[] = []
  for (const d of doors)
    d.leaves.forEach((leaf, side) => {
      for (const m of leaf.children)
        if (m instanceof T.Mesh)
          pieces.push({ id: d.id, side, geometry: pack(m.geometry) })
    })
  const rest = pack(g)
  const transfer = [rest, ...pieces.map((p) => p.geometry)].flatMap((b) =>
    Object.values(b).map((a) => a.values.buffer),
  )
  self.postMessage({ rest, pieces }, { transfer })
}
