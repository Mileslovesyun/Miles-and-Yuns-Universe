import { it, expect } from 'vitest'
import * as T from 'three'
import { readFileSync } from 'node:fs'
import { panel, type Pattern } from '../src/interior/ornament'
import { modelPiece } from '../src/interior/furniture'
import { mantel } from '../src/interior/mantel'
import { fittings } from '../src/interior/suites'
import { contacts } from '../src/interior/contacts'

it('keeps all seven panel UV islands in the illustrated sheet and separated', () => {
  const keys: Pattern[] = [
    'tracery',
    'mat',
    'indigo',
    'wine',
    'rug',
    'valley',
    'heavens',
  ]
  expect(
    readFileSync('public/assets/residence/patterns.jpg').subarray(0, 2),
  ).toEqual(Buffer.from([255, 216]))
  const bounds: T.Box2[] = []
  for (const k of keys) {
    const uv = panel(k, 1, 1).attributes.uv
    const b = new T.Box2()
    for (let i = 0; i < uv.count; i++)
      b.expandByPoint(new T.Vector2(uv.getX(i), uv.getY(i)))
    expect(
      new T.Box2(new T.Vector2(0, 0), new T.Vector2(1, 1)).containsBox(b),
    ).toBe(true)
    expect(bounds.some((q) => q.intersectsBox(b))).toBe(false)
    bounds.push(b)
  }
})
it('keeps every mantel decoration inside one measured hearth envelope', () => {
  const hearths = fittings.filter((f) => f.kind === 'hearth')
  const counts = new Set()
  mantel((g) => {
    g.computeBoundingBox()
    const { min, max } = g.boundingBox!
    const hearth = hearths.find((f) =>
      [min, max].every(
        (v) =>
          Math.abs(v.x - f.x) <= f.half &&
          v.y > 1.35 &&
          v.y < 3.9 &&
          (v.z - f.z) * Math.cos(f.angle) >= 0 &&
          (v.z - f.z) * Math.cos(f.angle) <= f.depth,
      ),
    )
    expect(hearth).toBeDefined()
    counts.add(hearth)
  })
  expect(counts.size).toBe(2)
})
it('leaves the oven door and canopy embroidery exposed to the room', () => {
  function face(
    kind: string,
    w: number,
    d: number,
    h: number,
    x: number,
    y: number,
  ) {
    const meshes: T.Mesh[] = []
    modelPiece([kind, 0, 0, 0, w, d, h], (g, m) => {
      const mesh = new T.Mesh(
        g,
        new T.MeshBasicMaterial({ side: T.DoubleSide }),
      )
      mesh.name = String(m)
      meshes.push(mesh)
    })
    return new T.Raycaster(
      new T.Vector3(x, y + 0.011, d),
      new T.Vector3(0, 0, -1),
    ).intersectObjects(meshes)[0].object.name
  }
  expect(face('bed', 2.14, 2.12, 3.29, 0.1, 2.98)).toBe('pattern')
  expect(face('oven', 1.26, 0.83, 1.69, 0.042, 0.58)).toBe(String(0x211926))
  expect(face('oven', 1.26, 0.83, 1.69, 0, 0.58)).toBe('brass')
})
it('uses a single contact layer without depth writes or shadow passes', () => {
  const mesh = contacts()
  expect(mesh.material.transparent).toBe(true)
  expect(mesh.material.depthWrite).toBe(false)
  expect(mesh.castShadow).toBe(false)
  expect(mesh.geometry.attributes.color.itemSize).toBe(4)
})
