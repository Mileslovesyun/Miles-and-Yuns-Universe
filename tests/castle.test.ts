import { expect, it } from 'vitest'
import { Box3, Mesh, PerspectiveCamera, Raycaster, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readFileSync } from 'node:fs'
import { castleViews } from '../src/castleViews'
import { clear, groundLevel, move } from '../src/navigation/walk'

const bytes = Uint8Array.from(
  readFileSync('public/assets/castle/moonpine-D.glb'),
)
const model = (await new GLTFLoader().parseAsync(bytes.buffer, '')).scene
model.position.set(35, 25, -245)
model.updateMatrixWorld(true)
it('keeps solid roofs slate blue and both glass structures transparent', () => {
  const roofs: string[] = []
  model.traverse((o) => {
    if (
      o instanceof Mesh &&
      (o.name.endsWith('slate') || ['Spire', 'Crown_cap'].includes(o.name))
    ) {
      roofs.push(o.name)
      expect(o.material.name).toBe('Slate blue')
    }
  })
  expect(roofs.length).toBe(10)
  for (const name of ['Dome_glass', 'Conservatory_glass', 'Skylight']) {
    const m = model.getObjectByName(name) as Mesh
    if (Array.isArray(m.material))
      throw new Error('Expected one glazed surface')
    expect(m.material.name).toBe('Glazing')
    expect(m.material.transparent).toBe(true)
  }
})
it('places all four masses across the primary view and keeps the pond in frame', () => {
  const view = castleViews[0]
  const cam = new PerspectiveCamera(view.fov, 1.6, 0.08, 800)
  cam.position.set(...view.eye)
  cam.lookAt(...view.target)
  cam.updateMatrixWorld()
  for (const [name, target] of [
    ['Spire', 0.395],
    ['Main_gable_•_slate', 0.525],
    ['Dome_glass', 0.735],
    ['Conservatory_glass', 0.864],
  ] as const) {
    const box = new Box3().setFromObject(model.getObjectByName(name)!)
    const top = box.getCenter(new Vector3())
    top.y = box.max.y
    if (name.startsWith('Main')) top.z = box.max.z
    top.project(cam)
    expect(Math.abs((top.x + 1) / 2 - target)).toBeLessThan(0.04)
    expect(top.y).toBeLessThan(1)
  }
  const pond = model.getObjectByName('Pond_footprint') as Mesh
  const points = pond.geometry.attributes.position
  for (let i = 0; i < points.count; i++) {
    const p = new Vector3()
      .fromBufferAttribute(points, i)
      .applyMatrix4(pond.matrixWorld)
      .project(cam)
    expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(1)
  }
})
it('starts every castle walk on accessible ground', () => {
  for (const { eye, walkAt } of castleViews) {
    const [x, z] = walkAt ?? [eye[0], eye[2]]
    expect(clear(x, z)).toBe(true)
    if (!walkAt) expect(eye[1] - groundLevel(x, z)).toBeCloseTo(1.65)
  }
})
it('blocks the pool, planting strips, stair sides and outer wall', () => {
  for (const [u, d] of [
    [10.2, 23.8],
    [-12, 11],
    [20, 19],
    [0, 15.8],
    [-5, 6],
    [-8, 14.2],
    [-2.5, 23],
  ])
    expect(clear(35 + u, d - 245)).toBe(false)
  const p = { x: 30, z: -225 }
  move(p, 20, 0)
  expect(p.x).toBeLessThan(31.8)
  const east = { x: 34, z: -225 }
  move(east, -10, 0)
  expect(east.x).toBeGreaterThan(32.95)
  const stop = { x: 30, z: -212 }
  move(stop, 0, -45)
  expect(stop.z).toBeGreaterThanOrEqual(-238.26)
  expect(stop.z).toBeLessThan(-238.1)
})
it('follows the real treads to within one riser and clears the porch', () => {
  const down = new Vector3(0, -1, 0)
  for (let z = -219; z >= -238.25; z -= 0.08) {
    const y = groundLevel(30, z)
    const ray = new Raycaster(new Vector3(30, y + 1.65, z), down)
    const floor = ray.intersectObject(model)[0]
    expect(Math.abs(floor.point.y - y)).toBeLessThan(0.179)
  }
  for (const x of [28.56, 30, 31.44]) {
    const ray = new Raycaster(
      new Vector3(x, 26.65, -231),
      new Vector3(0, 0, -1),
      0,
      7.7,
    )
    expect(ray.intersectObject(model)).toHaveLength(0)
  }
})

import { unwrap } from '../src/world/masonry'
it('unwraps castle walls and slate without collapsed or unbounded UV triangles', () => {
  model.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const g = unwrap(o.geometry.clone(), o.name)
    const uv = g.attributes.uv
    expect(uv.count).toBe(g.attributes.position.count)
    if (
      ![
        'Limestone',
        'Light stone',
        'Tower stone',
        'Slate blue',
        'Rock',
      ].includes(o.material.name)
    )
      return
    for (let j = 0; j < uv.count; j += 3) {
      const u = uv.getX(j),
        v = uv.getY(j)
      const det =
        (uv.getX(j + 1) - u) * (uv.getY(j + 2) - v) -
        (uv.getX(j + 2) - u) * (uv.getY(j + 1) - v)
      if (!(Math.abs(det) > 1e-10 && Math.abs(det) < 200))
        throw Error(o.name + ' UV at ' + j + ' ' + det)
    }
  })
})

it('walks the entire upper garden loop in both directions without a height change', () => {
  const loop = [
    [30, -232.4],
    [58.25, -232.4],
    [58.25, -262],
    [20, -262],
    [20, -232.4],
    [30, -232.4],
  ]
  for (const route of [loop, loop.slice().reverse()]) {
    const p = { x: 30, z: -232.4 }
    for (const [x, z] of route) {
      move(p, x - p.x, z - p.z)
      expect(p.x).toBeCloseTo(x)
      expect(p.z).toBeCloseTo(z)
      expect(groundLevel(p.x, p.z)).toBe(25)
    }
  }
  for (const [x, z] of [
    [35, -259],
    [51, -241],
    [25, -241],
    [35, -265],
    [60, -241],
    [18, -243],
  ])
    expect(clear(x, z)).toBe(false)
})
