import './node-source.mjs'
import * as T from 'three'
const { prepareFurniture, modelPiece } = await import(
  '../../src/interior/furniture.ts'
)
const { layout } = await import('../../src/interior/layout.ts')
const { contacts } = await import('../../src/interior/contacts.ts')
const { finishes, interiorFinish } = await import(
  '../../src/interior/finishes.ts'
)
const { greybox } = await import('../../src/interior/greybox.ts')
const parts = prepareFurniture()
const total = {}
for (const part of layout)
  modelPiece(part, (g) => {
    const n = part[0]
    total[n] = (total[n] || 0) + g.attributes.position.count / 3
  })
console.log('Triangles per family', total)
console.log(
  'Piece count',
  layout.length,
  'Batch count',
  parts.length,
  'Triangles',
  Object.values(total).reduce((a, b) => a + b, 0),
)
// The two mantels belong to the building, outside the movable piece inventory.
const assembled = parts.reduce(
  (n, p) => n + p.geometry.position.values.length / 9,
  0,
)
console.log(
  'Additional mantel triangles',
  assembled - Object.values(total).reduce((a, b) => a + b, 0),
)
const root = new T.Group()
greybox(
  root,
  new Map(Object.keys(finishes).map((n) => [n, interiorFinish(n)])),
  parts,
)
const rooms = root.children[0]
const contact = contacts()
console.log(
  'Additional contact triangles',
  contact.geometry.attributes.position.count / 3,
)
rooms.add(contact)
let bytes = 0,
  tris = 0
rooms.traverse((o) => {
  if (!o.isMesh) return
  const g = o.geometry
  for (const a of [...Object.values(g.attributes), g.index])
    if (a) bytes += a.array.byteLength
  tris += (g.index ? g.index.count : g.attributes.position.count) / 3
})
console.log(
  'Core rooms without moving door leaves',
  rooms.children.length,
  bytes,
  'bytes',
  tris,
  'triangles',
)
