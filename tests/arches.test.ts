import { expect, it } from 'vitest'
import * as T from 'three'
import { passages, Residence, libraryNiche } from '../src/interior/walk'
import { pointedHeads } from '../src/interior/tracery'

it('keeps eleven paired passages clear and reserves the split-level niche', () => {
  expect(passages).toHaveLength(12)
  const group = new T.Group()
  const material = new T.MeshBasicMaterial({side: T.DoubleSide})
  pointedHeads(g => group.add(new T.Mesh(g, material)), 0, 1, 2)
  const visitor = new Residence()
  expect(visitor.valid(1, -5.1, 7.3)).toBeUndefined()
  const ray = new T.Raycaster()
  for (const {x,y,z,alongX,width} of passages) {
    if (x === libraryNiche.x && z === libraryNiche.z) continue
    for (const fraction of [-0.48,-0.3,0,0.3,0.48]) {
      ray.set(new T.Vector3(x + (alongX ? fraction*width : 0), y+0.01,
        z + (alongX ? 0 : fraction*width)), new T.Vector3(0,1,0))
      const hit = ray.intersectObject(group)[0]
      expect(hit.distance).toBeGreaterThan(1.91)
      expect(hit.distance).toBeLessThan(3.5)
    }
  }
})

it('reserves the full plinth footprint on straight and diagonal approaches', () => {
  const visitor = new Residence()
  expect(visitor.valid(-2.429, 3.492, 0)).toBeUndefined()
  for (const {x,y,z,alongX,width} of passages)
    for (const sign of [-1,1])
      for (const face of [-1,1])
        for (const [inset, normal] of [[0,0.46],[0.33,0.37]]) {
          const u = sign * (width / 2 + 0.092 - inset)
          const v = face * normal
          expect(visitor.valid(x+(alongX ? u : v),z+(alongX ? v : u),y)).toBeUndefined()
        }
})

it('keeps the west arcade and widened newels outside the walking disc', () => {
  const visitor = new Residence()
  expect(visitor.valid(-8.74, 0, 0)).toBeUndefined()
  expect(visitor.valid(-8.62, 0, 0)).toBe(0)
  expect(visitor.valid(-2.67, -2.04, 0)).toBeUndefined()
  expect(visitor.valid(-2.71, -2.04, 0)).toBe(0)
})

it('keeps a continuous stone face on both sides above the library arch', () => {
  const { x, z, top, width, left, right } = libraryNiche
  const group = new T.Group()
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide })
  pointedHeads((g, color) => {
    if (color === 1) group.add(new T.Mesh(g, material))
  }, 1, 2, 3)
  for (const side of [-1, 1]) {
    const ray = new T.Raycaster()
    for (const u of [left+.01,x-width/2-.001,x-width/2+.001,x,x+width/2-.001,x+width/2+.001,right-.01]) {
      ray.set(new T.Vector3(u,top-.05,z+side),new T.Vector3(0,0,-side))
      expect(ray.intersectObject(group)[0].distance).toBeCloseTo(.93,4)
    }
  }
})
