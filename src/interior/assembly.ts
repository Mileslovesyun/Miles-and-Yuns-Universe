import { bedroomDoors } from './bedroom'
import { architecturalMaterials } from './finishes'
import { memoryPanels } from './reveals'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { house } from './walk'
import { greybox } from './greybox'
import { pack, unpack, type Result } from './transfer'

// Retain the joined original for a sealed exterior. As soon as any connection
// opens, keep the complete continuous geometry active through the return walk.
export async function assemble(model: T.Group, details: T.Group) {
  const worker = new Worker(new URL('./relief.worker.ts', import.meta.url), {
    type: 'module',
  })
  const batches: {
    mesh: T.Mesh
    original: T.BufferGeometry
    cut: T.BufferGeometry
  }[] = []
  const movements: ((force: boolean) => void)[] = []
  try {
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
        const result = await new Promise<Result | null>((resolve, reject) => {
          worker.onerror = (e) => reject(new Error(e.message))
          worker.onmessageerror = reject
          worker.onmessage = (e) => resolve(e.data)
          worker.postMessage(data)
        })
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
              dest.addUpdateRange(start * 3, source.position.count * 3)
              dest.needsUpdate = true
            }
          })
        })
      }
  } finally {
    worker.terminate()
  }
  const finishes = await architecturalMaterials()
  const safety = greybox(model,finishes)
  const rooms = model.getObjectByName('Interior • spatial study')!
  movements.push(bedroomDoors(rooms, house.doors.find(d=>d.id==='B18')!, finishes))
  const balcony = house.doors.find(d=>d.id==='B15')!
  const lining = memoryPanels(rooms, mergeGeometries)
  movements.push(()=>{ for (const slide of lining) slide(balcony.t) })
  let active = false
  rooms.visible = false
  const glow = model.getObjectByName('Lantern glow') as T.Points | undefined
  const positions = glow?.geometry.attributes.position
  const lamps = glow?.geometry.attributes.radius
  const panelLights: { index: number; radius: number }[] = []
  if (positions && lamps)
    for (let i = 0; i < positions.count; i++) {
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
      rooms.visible = open
      active = open
    }
    for (const update of movements) update(false)
  }
  house.setAssembly(false)
  house.ready = true
}
