import { loadPatterns } from './ornament'
import { contacts } from './contacts'
import { bedroomDoors } from './bedroom'
import { finishes as palette, loadFinishes, type Finish } from './finishes'
import { memoryPanels } from './reveals'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { house } from './walk'
import { greybox } from './greybox'
import { pack, unpack, type Result, type FurnitureBatch } from './transfer'

// Retain the joined original for a sealed exterior. As soon as any connection
// opens, keep the complete continuous geometry active through the return walk.
type Shell = { model: T.Group; details: T.Group }

function request<R>(
  worker: Worker,
  data: unknown,
  transfer: Transferable[] = [],
) {
  return new Promise<R>((resolve, reject) => {
    worker.onerror = (e) => reject(new Error(e.message))
    worker.onmessageerror = reject
    worker.onmessage = (e) => resolve(e.data)
    worker.postMessage(data, transfer)
  })
}

// Reuse the relief worker for furniture while GLB loading and map decoding
// are in flight. Rooms are attached only after all three jobs succeed.
export async function assemble(shell: Promise<Shell>) {
  const worker = new Worker(new URL('./relief.worker.ts', import.meta.url), {
    type: 'module',
  })
  try {
    const furniture = request<FurnitureBatch[]>(worker, 'furniture')
    const patterns = loadPatterns()
    const materials = loadFinishes(Object.keys(palette) as Finish[])
    const structure = Promise.all([shell, furniture]).then(
      async ([{ model, details }]) => {
        const motion = await carveShell(model, details, worker)
        return { model, ...motion }
      },
    )
    // Build the room collection while the worker cuts the exterior batches.
    // Stage it separately so shell traversal can never pick up an inner wall.
    const interior = Promise.all([materials, furniture, patterns]).then(
      ([finishes, parts, patterns]) => {
        const staging = new T.Group()
        const safety = greybox(staging, finishes, parts, patterns)
        const rooms = staging.getObjectByName('Interior • spatial study')!
        return { finishes, rooms, safety }
      },
    )
    const [{ model, batches, movements }, { finishes, rooms, safety }] =
      await Promise.all([structure, interior])
    rooms.add(contacts())
    model.add(rooms, safety)
    movements.push(
      bedroomDoors(rooms, house.doors.find((d) => d.id === 'B18')!, finishes),
    )
    const balcony = house.doors.find((d) => d.id === 'B15')!
    const lining = memoryPanels(rooms, mergeGeometries)
    movements.push(() => {
      for (const slide of lining) slide(balcony.t)
    })
    let active = false
    rooms.visible = false
    const glow = model.getObjectByName('Lantern glow') as T.Points | undefined
    const positions = glow?.geometry.attributes.position
    const lamps = glow?.geometry.attributes.radius
    const panelLights: { index: number; radius: number }[] = []
    const buried: { index: number; radius: number }[] = []
    if (positions && lamps)
      for (let i = 0; i < positions.count; i++) {
        // Four glow sprites from the angled garden garland are inside the bedroom liner.
        const x = positions.getX(i),
          y = positions.getY(i),
          z = positions.getZ(i)
        const bedroom =
          x > 2.49 && x < 2.94 && z > 6 && z < 6.6 && y > 4.7 && y < 5.1
        const dining = Math.hypot(x - 7.409, y - 2.477, z - 5.339) < 0.01
        if (bedroom || dining) buried.push({ index: i, radius: lamps.getX(i) })
        if (
          Math.abs(positions.getX(i) + 5) < 0.01 &&
          Math.abs(positions.getZ(i) - 6.19) < 0.01
        )
          panelLights.push({ index: i, radius: lamps.getX(i) })
      }
    house.setAssembly = (open) => {
      if (lamps && panelLights.length) {
        for (const { index, radius } of panelLights)
          lamps.setX(index, radius * (1 - house.doors[0].t))
        lamps.needsUpdate = true
      }
      const lift = house.doors[2].t
      safety.visible = lift > 0
      safety.scale.y = Math.max(0.001, Math.min(1, lift * 3))
      if (open !== active) {
        for (const { mesh, original, cut } of batches)
          mesh.geometry = open ? cut : original
        if (lamps && buried.length) {
          for (const { index, radius } of buried)
            lamps.setX(index, open ? 0 : radius)
          lamps.needsUpdate = true
        }
        rooms.visible = open
        active = open
      }
      for (const update of movements) update(false)
    }
    house.setAssembly(false)
    house.ready = true
    return model
  } finally {
    worker.terminate()
  }
}

async function carveShell(model: T.Group, details: T.Group, worker: Worker) {
  const batches: {
    mesh: T.Mesh
    original: T.BufferGeometry
    cut: T.BufferGeometry
  }[] = []
  const movements: ((force: boolean) => void)[] = []
  for (const group of [model, details])
    for (const mesh of group.children) {
      if (
        !(
          mesh instanceof T.Mesh &&
          (mesh.material instanceof T.MeshStandardMaterial ||
            // The conservatory ring runs through the opaque east wing.
            // Cut its buried portion with the wing, retaining every exposed pane.
            (mesh.material instanceof T.ShaderMaterial &&
              mesh.name.startsWith('Conservatory')))
        )
      )
        continue
      const original: T.BufferGeometry = mesh.geometry
      const data = pack(original.index ? original.toNonIndexed() : original)
      // Only the expanded scratch arrays can be transferred. Never
      // detach an attribute belonging to the original sealed facade.
      const transfer = original.index
        ? Object.values(data).map((a) => a.values.buffer as ArrayBuffer)
        : []
      const result = await request<Result | null>(worker, data, transfer)
      if (!result) continue
      const rest = unpack(result.rest)
      const leaves = result.pieces.map((p) => unpack(p.geometry))
      const cut = leaves.length ? mergeGeometries([rest, ...leaves]) : rest
      batches.push({ mesh, original, cut })
      let offset = rest.attributes.position.count
      result.pieces.forEach(({ id, side }, i) => {
        const door = house.doors.find((d) => d.id === id)!
        const leaf = door.leaves[side],
          pivot = leaf.position.clone()
        const start = offset,
          source = leaves[i].attributes
        offset += source.position.count
        let previous = 0
        movements.push((force) => {
          if (!force && previous === door.t) return
          previous = door.t
          const v = new T.Vector3()
          for (const key of ['position', 'normal']) {
            const dest = cut.attributes[key] as T.BufferAttribute
            for (let j = 0; j < source.position.count; j++) {
              v.fromBufferAttribute(source[key], j)
              if (key === 'position') v.sub(pivot)
              v.applyQuaternion(leaf.quaternion)
              if (key === 'position') v.add(leaf.position)
              dest.setXYZ(start + j, v.x, v.y, v.z)
            }
            // An off-screen leaf may move many times before its next GPU upload.
            const count = source.position.count * 3
            if (
              !dest.updateRanges.some(
                (r) => r.start === start * 3 && r.count === count,
              )
            )
              dest.addUpdateRange(start * 3, count)
            dest.needsUpdate = true
          }
        })
      })
    }
  return { batches, movements }
}
