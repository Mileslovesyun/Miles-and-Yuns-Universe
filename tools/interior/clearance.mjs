// Offline, double-sided ray survey of the actual articulated triangles.
// Node 24. The worker and this audit share the same carve() implementation.
import { registerHooks, stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
globalThis.location = { search: '' }
registerHooks({
  resolve(id, ctx, next) {
    if (
      id.startsWith('.') &&
      ctx.parentURL?.endsWith('.ts') &&
      !id.includes('.json')
    )
      id += '.ts'
    return next(id, ctx)
  },
  load(url, ctx, next) {
    if (url.endsWith('/plates.json'))
      return {
        format: 'module',
        shortCircuit: true,
        source: 'export default ' + readFileSync(new URL(url), 'utf8'),
      }
    if (!url.endsWith('.ts')) return next(url, ctx)
    return {
      format: 'module',
      shortCircuit: true,
      source: stripTypeScriptTypes(readFileSync(new URL(url), 'utf8'), {
        mode: 'transform',
      }),
    }
  },
})
const { house, steps, spirals } = await import('../../src/interior/walk.ts')
const { greybox } = await import('../../src/interior/greybox.ts')
const { carve } = await import('../../src/interior/portals.ts')
const { estate } = await import('../../src/world/estate.ts')
const root = new T.Group()
estate(root)
const bytes = readFileSync('public/assets/castle/moonpine-D.glb')
const glb = await new GLTFLoader().parseAsync(
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  '',
)
glb.scene.updateMatrixWorld()
glb.scene.traverse((m) => {
  if (m.isMesh)
    root.add(
      Object.assign(
        new T.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld), m.material),
        { name: m.name },
      ),
    )
})
for (const m of root.children)
  if (
    m.isMesh &&
    m.material.isMeshStandardMaterial &&
    (m.material.name !== 'Glazing' || m.name.startsWith('Conservatory'))
  )
    m.geometry = carve(
      m.geometry.index ? m.geometry.toNonIndexed() : m.geometry,
      m.material,
      house.doors,
    )
for (const d of house.doors) {
  d.target = 1
  d.update(1)
  root.add(...d.leaves)
}
const { finishes, interiorFinish } = await import("../../src/interior/finishes.ts")
const materials = new Map(Object.keys(finishes).map(name=>[name,interiorFinish(name)]))
greybox(root,materials)
root.updateMatrixWorld()
const entrance = house.doors[0]
console.log(
  'Open entrance bounds',
  entrance.leaves.map((l) => {
    const box = new T.Box3().setFromObject(l, true)
    return [box.min.toArray(), box.max.toArray()]
  }),
)
const cells = new Map(),
  v = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
const key = (x, z) => x * 1000 + z
root.traverse((m) => {
  if (!m.isMesh) return
  const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry,
    p = g.attributes.position
  for (let i = 0; i < p.count; i += 3) {
    for (let k = 0; k < 3; k++)
      v[k].fromBufferAttribute(p, i + k).applyMatrix4(m.matrixWorld)
    const [a, b, c] = v
    if (Math.max(a.y, b.y, c.y) < -0.45 || Math.min(a.y, b.y, c.y) > 18.4)
      continue
    const x0 = Math.max(-14, Math.floor(Math.min(a.x, b.x, c.x))),
      x1 = Math.min(22, Math.floor(Math.max(a.x, b.x, c.x)))
    const z0 = Math.max(-17, Math.floor(Math.min(a.z, b.z, c.z))),
      z1 = Math.min(13, Math.floor(Math.max(a.z, b.z, c.z)))
    if (x1 < x0 || z1 < z0) continue
    const tri = [
      a.clone(),
      b.clone(),
      c.clone(),
      m.parent.name +
        ' ' +
        (m.material.name || m.material.color?.getHexString()),
    ]
    for (let u = x0; u <= x1; u++)
      for (let w = z0; w <= z1; w++) {
        const id = key(u, w)
        if (!cells.has(id)) cells.set(id, [])
        cells.get(id).push(tri)
      }
  }
})
const ray = new T.Ray(new T.Vector3(), new T.Vector3(0, 1, 0)),
  hit = new T.Vector3()
const groups = {},
  failed = []
function sample(id, x, y, z, slop = 0.05, offset = 0.085) {
  ray.origin.set(x, -1, z)
  let floor = -Infinity,
    above = Infinity,
    part = ''
  for (const [a, b, c, name] of cells.get(key(Math.floor(x), Math.floor(z))) ??
    []) {
    if (!ray.intersectTriangle(a, b, c, false, hit)) continue
    if (hit.y <= y + offset) floor = Math.max(floor, hit.y)
    else if (hit.y < above) {
      above = hit.y
      part = name
    }
  }
  groups[id] = (groups[id] ?? 0) + 1
  if (y - floor > slop || above - y < 1.8 - 1e-4)
    failed.push({ id, x, y, z, floor, above, part })
}
for (const d of house.doors) {
  if (d.id === 'Dome') continue
  const c = Math.cos(d.angle),
    s = Math.sin(d.angle)
  for (const u of [-0.31, 0.018, 0.31]) {
    const start = d.id === 'W087' ? 0 : -0.5
    for (let j = 0; j <= 20; j++) {
      const v = start + ((0.53 - start) * j) / 20
      sample(d.id, d.x + c * u + s * v, d.y, d.z - s * u + c * v)
    }
  }
}
for (const [x, z, y] of steps) sample('straight', x, y, z)
for (const { x, z, a, y } of spirals)
  for (const r of [0.47, 0.78, 1.09]) {
    const q = a + Math.PI / 16
    sample(x < 0 ? 'west' : 'east', x + r * Math.sin(q), y, z + r * Math.cos(q))
  }
for (let i = 0; i <= 24; i++) sample('deck', 8.55 + i * 0.06, 15.5275, 3.94)
// Follow the runtime footprints through the whole residence. Keep all
// openings open here to test the physical mesh underneath each threshold.
// tests/routes.test.ts checks the individual interlocks and return closures.
house.ready = true
const { links, stops } = house.graph
for (const { from, to, via } of links) {
  const a = stops[from],
    b = stops[to]
  const p = new T.Vector3(35 + a.x, 26.65 + a.y, -245 + a.z)
  for (const [x, z] of [...via, [b.x, b.z]]) {
    const dx = x + 35 - p.x,
      dz = z - 245 - p.z,
      n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.09))
    for (let k = 0; k < n; k++) {
      const before = p.clone().sub(new T.Vector3(35, 26.65, -245))
      house.travel(p, dx / n, dz / n)
      const delta = p
        .clone()
        .sub(new T.Vector3(35, 26.65, -245))
        .sub(before)
      const length = delta.length()
      if (length > 1e-6) {
        const direction = delta.clone().normalize()
        for (const height of [0.36, 1.1, 1.65]) {
          const axis = new T.Ray(
            before.clone().add(new T.Vector3(0, height, 0)),
            direction,
          )
          const ids = new Set([
            key(Math.floor(before.x), Math.floor(before.z)),
            key(Math.floor(p.x - 35), Math.floor(p.z + 245)),
          ])
          for (const id of ids)
            for (const [a, b, c, name] of cells.get(id) ?? []) {
              if (
                axis.intersectTriangle(a, b, c, false, hit) &&
                axis.origin.distanceTo(hit) <= length + 1e-6
              )
                failed.push({
                  id: from + '-' + to,
                  intersection: hit.toArray(),
                  name,
                })
            }
        }
      }
      sample(
        'route ' + from + '-' + to,
        p.x - 35,
        p.y - 26.65,
        p.z + 245,
        0.055,
        0.095,
      )
    }
    if (Math.hypot(x + 35 - p.x, z - 245 - p.z) > 0.02)
      throw Error('Blocked at ' + from + ' → ' + to + ' ' + p.toArray())
  }
}
console.log('Samples by opening and stair group', groups)
console.log(
  'Total',
  Object.values(groups).reduce((a, b) => a + b, 0),
  'failed',
  failed.length,
)
if (failed.length) {
  for (const e of failed.slice(0, 150))
    console.log(
      JSON.stringify(e, (k, v) =>
        typeof v === 'number' ? Number(v.toFixed(4)) : v,
      ),
    )
  process.exitCode = 1
}
