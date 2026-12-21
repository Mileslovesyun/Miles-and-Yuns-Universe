import { compactNormals, indexNeighbours, staticBatches } from './batches'
import { unpack, type FurnitureBatch } from './transfer'
import { chandeliers, wick } from './fixtures'
import { splitSlab, finishByBatch, projectFinish, type Finish, type FloorFinish } from './finishes'
import { reveals, windowCases } from './reveals'
import { suites, rafters } from './suites'
import { royalHall } from './royal'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { cut, prism } from './cut'
import { pointedHeads } from './tracery'
import { linings } from './linings'
import {
  house,
  steps,
  walls,
  libraryNiche,
  spirals,
  towers,
  guardSegments,
  landing,
} from './walk'
import plates from './plates.json'

export function greybox(root: T.Group, floors?: Map<Finish,T.MeshStandardMaterial>, furniture:FurnitureBatch[]=[], patterns?:T.MeshStandardMaterial) {
  const surfaces:Record<FloorFinish,T.BufferGeometry[]>={polishedStone:[],parquet:[]}
  const rooms = new T.Group()
  rooms.name = 'Interior • spatial study'
  // Combine the small shared furniture finishes with their architectural
  // equivalents after UV projection. Keep large spatial groups independent.
  const shared=new Map<Finish,T.BufferGeometry[]>()
  const paint = new Map<number, T.BufferGeometry[]>()
  for(const {surface,geometry} of furniture){
    if(surface==='wick'){
      paint.set(wick,[unpack(geometry)])
      continue
    }
    if(surface==='pattern'){
      const material=patterns??new T.MeshStandardMaterial({side:T.DoubleSide})
      const mesh=new T.Mesh(unpack(geometry),material)
      mesh.name='Residence • decorated surfaces'
      rooms.add(mesh)
      continue
    }
    if(surface!=='accents' && geometry.position.values.length<40500){
      if(!shared.has(surface)) shared.set(surface,[])
      shared.get(surface)!.push(unpack(geometry))
      continue
    }
    const mat=surface==='accents'?new T.MeshStandardMaterial({vertexColors:true}):floors!.get(surface)!
    const mesh=new T.Mesh(unpack(geometry),mat)
    mesh.name='Residence • '+surface
    rooms.add(mesh)
  }
  function solid(g: T.BufferGeometry, col: number) {
    g = g.index ? g.toNonIndexed() : g
    if (!g.attributes.position.count) return
    g.deleteAttribute('uv')
    g.computeVertexNormals()
    const group = paint.get(col) ?? []
    group.push(g)
    paint.set(col, group)
  }
  const masonry = 0xd3cabc,
    paving = 0x9fa8b1,
    ash = 0xa99076,
    rail = 0x55596a
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    theta = 0,
  ) {
    solid(new T.BoxGeometry(w, h, d).rotateY(theta).translate(x, y, z), c)
  }
  const panel = (
    x: number,
    z: number,
    u: number,
    v: number,
    base: number,
    top: number,
    thickness: number,
    c: number,
  ) => {
    block(
      (x + u) / 2,
      (base + top) / 2,
      (z + v) / 2,
      Math.hypot(u - x, v - z),
      top - base,
      thickness,
      c,
      Math.atan2(z - v, u - x),
    )
  }
  const outline = (ring: number[][]) =>
    ring.map(([x, z]) => new T.Vector2(x, -z))
  for (const f of plates)
    for (const [boundary, ...holes] of f.geometry) {
      const profile = new T.Shape(outline(boundary))
      profile.holes = holes.map((r) => new T.Path(outline(r)))
      const slab = new T.ExtrudeGeometry(profile, {
        depth: 0.19,
        bevelEnabled: false,
      })
      slab.rotateX(-Math.PI / 2).translate(0, f.level - 0.18, 0)
      if (!floors) solid(slab,paving)
      else {
        const {top,rest}=splitSlab(slab)
        surfaces[f.level===0?'polishedStone':'parquet'].push(top)
        solid(rest,paving)
      }
    }
  if(floors) for(const name of ['polishedStone','parquet'] as const){
    const material=floors.get(name)!
    const mesh=new T.Mesh(mergeGeometries(surfaces[name]),material)
    mesh.name='Floor • '+name
    rooms.add(mesh)
  }
  // Lined perimeter follows the measured footprint. Recess the openings in every storey.
  const liner = new T.MeshStandardMaterial({
    color: masonry,
    side: T.DoubleSide,
  })
  const eastLanding = prism(10.3, 4.4, 4.84, 4.84, 6.16, 7.13, 0, 40)
  for (const f of plates.filter((p) => p.level === 0 || p.level === 4.15)) {
    for (const [boundary] of f.geometry)
      for (let k = 0; k < boundary.length; k++) {
        const [x, z] = boundary[k],
          [u, v] = boundary[(k + 1) % boundary.length]
        if (x < -3.8 && x > -6.2 && z > 5.49 && v > 5.49 && !f.level) continue
        const h = f.level ? 2.97 : 3.96
        // North bay has one storey. Keep the ceiling underneath slab 15.
        const w = Math.hypot(x - u, z - v)
        if (w < 0.005) continue
        const g = new T.BoxGeometry(w + 0.004, h, 0.08)
          .rotateY(Math.atan2(z - v, u - x))
          .translate((x + u) / 2, f.level + h / 2, (z + v) / 2)
          .toNonIndexed()
        let rest = f.level ? cut(g, eastLanding).rest : g
        for (const opening of reveals) {
          if (opening.y >= f.level && opening.y < f.level + h)
            rest = cut(rest, opening.cut).rest
        }
        for (const door of house.doors)
          for (const volume of door.cutters) rest = cut(rest, volume).rest
        solid(rest, masonry)
      }
  }
  windowCases(solid)
  chandeliers(solid)
  linings(solid, masonry)
  // Span the split between the wing ceilings and raised central floor.
  for (const [x, z, u, v] of [
    [-4.05, 0.65, -4.05, -4.4],
    [-4.05, -4.4, 3.05, -4.4],
    [3.05, -4.4, 3.05, 1.3],
    [2.9, 1.3, 2.9, 4.59],
  ]) {
    panel(x, z, u, v, 7.14, 8.8, 0.07, masonry)
  }
  // The rotunda's first-floor recesses stop at the intermediate landing.
  const drum = new T.CylinderGeometry(2.5, 2.5, 0.98, 48, 1, true)
    .translate(10.3, 6.64, 4.4)
    .toNonIndexed()
  let upperDrum = drum
  for (const cutter of house.doors.find((d) => d.id === 'B27')!.cutters)
    upperDrum = cut(upperDrum, cutter).rest
  solid(upperDrum, masonry)
  for (const [a, b, c, d, y, h] of walls) {
    // The bookcase surround and adjoining wall share one continuous face.
    if (b !== libraryNiche.z || d !== b || y !== libraryNiche.y)
      panel(a, b, c, d, y, h, 0.14, masonry)
    panel(a, b, c, d, y, y + 0.17, 0.18, rail)
  }
  // Close the library spandrel below the rear attic, away from the stairs.
  block(1.16,11.16,-4.8,6.6,2.32,.14,masonry)
  for(const h of [10.06,12.20]){
    block(1.16,h,-4.8,6.61,.12,.23,0x613826)
    block(1.16,h+.078,-4.8,6.61,.036,.245,0xd5aa60)
  }
  for(let i=-2;i<=2;i++){
    const x=1+i*1.25
    block(x,11.15,-4.884,1.10,1.81,.045,0xd5aa60)
    block(x,11.15,-4.914,1.016,1.725,.028,0x324361)
    solid(new T.TorusGeometry(.35,.028,6,32).translate(x,11.15,-4.936),0xd5aa60)
    for (let j=0;j<6;j++)
      solid(new T.OctahedronGeometry(.145).scale(.48,1,.24)
        .translate(0,.17,0).rotateZ(j*Math.PI/3).translate(x,11.15,-4.94),0xead8b6)
  }
  pointedHeads(solid, masonry, ash, rail)
  block(
    landing.x,
    landing.y - 0.064,
    landing.z,
    landing.width,
    0.1,
    landing.depth,
    ash,
  )
  for (const [x, z, y, w, d] of steps) {
    const thickness = w < 0.35 ? 0.19 : 0.17
    block(x, y + 0.006 - thickness / 2, z, w + 0.005, thickness, d + 0.005, ash)
  }
  for (const { x, z, a, y: top, base } of spirals) {
    const y = top === 15.5275 ? top - 0.014 : top
    const g = new T.RingGeometry(
      0.18,
      1.3,
      5,
      1,
      a - Math.PI / 2 - 0.003,
      Math.PI / 8 + 0.006,
    )
    solid(g.rotateX(-Math.PI / 2).translate(x, y, z), ash)
    if (top !== base) {
      const edge = new T.RingGeometry(.205,1.28,2,1,a-Math.PI/2+.004,.036)
      solid(edge.rotateX(-Math.PI/2).translate(x,y+.002,z),0xd5aa60)
    }
    const q = a + Math.PI / 8
    const dx = Math.sin(q),
      dz = Math.cos(q)
    block(
      x + 0.74 * dx,
      y - 0.09,
      z + 0.74 * dz,
      1.12,
      0.18,
      0.02,
      ash,
      q - Math.PI / 2,
    )
  }
  for (const t of towers) {
    // Fluting and collars stay inside the original 180 mm spindle radius.
    for (let i=0;i<12;i++){
      const a=i*Math.PI/6
      solid(new T.CylinderGeometry(.014,.014,15.34,6)
        .translate(t.x+.165*Math.sin(a),7.67,t.z+.165*Math.cos(a)),ash)
    }
    for (const y of t.levels.slice(0,-1))
      for(const offset of [.14,.25])
        solid(new T.CylinderGeometry(.18,.18,.056,24).translate(t.x,y+offset,t.z),0xd5aa60)
    solid(
      new T.CylinderGeometry(0.168, 0.168, 15.34, 24).translate(t.x, 7.67, t.z),
      rail,
    )
    solid(
      new T.CylinderGeometry(1.28, 1.28, 0.12, 32).translate(t.x, -0.045, t.z),
      paving,
    )
  }
  royalHall(solid)
  suites(solid)
  rafters(solid)
  // Actual side jambs and threshold. Leave original transom and exterior arch in place.
  for (const s of [-1, 1])
    block(-5 + s * 1.205, 1.05, 5.74, 0.095, 2.1, 0.49, masonry)
  block(-5, 2.19, 5.73, 2.53, 0.2, 0.46, masonry)
  block(-5, 0.012, 5.54, 2.3, 0.044, 0.44, paving)
  // The relief takes a slice of the original slab along with the backing.
  // Bridge each cut in the fixed frame, never on the retracting leaf.
  for (const d of house.doors) {
    if (d.id === 'Dome' || d.id === 'D051') continue
    const start = d.id === 'W087' ? -0.01 : -0.5,
      end = d.depth / 2 + 0.01
    const mid = (start + end) / 2
    block(
      d.x + mid * Math.sin(d.angle),
      d.y - 0.047,
      d.z + mid * Math.cos(d.angle),
      d.width,
      0.09,
      end - start,
      paving,
      d.angle,
    )
  }
  for (const [col, batch] of paint) {
    const name = finishByBatch.get(col)
    if (name && floors?.has(name)) {
      for (const piece of batch) projectFinish(piece, name === 'walnut' || name === 'oak')
      if(shared.has(name)){
        batch.push(...shared.get(name)!)
        shared.delete(name)
      }
      for(const geometry of staticBatches(batch))
        rooms.add(new T.Mesh(geometry, floors.get(name)!))
      continue
    }
    const mat = liner.clone()
    mat.color.set(col)
    if(col===wick) mat.name="Interior • candle"
    mat.emissive.set(col).multiplyScalar(0.15)
    mat.fog = false
    const mesh = new T.Mesh(mergeGeometries(batch), mat)
    mesh.receiveShadow = true
    rooms.add(mesh)
  }
  for(const [name,parts] of shared){
    const mesh=new T.Mesh(mergeGeometries(parts),floors!.get(name)!)
    mesh.name='Residence • '+name
    rooms.add(mesh)
  }
  const guard: T.BufferGeometry[] = []
  for (const [a, b, c, d] of guardSegments) {
    for (const height of [0.37, 0.94])
      guard.push(
        new T.BoxGeometry(c - a + 0.055, 0.067, d - b + 0.055).translate(
          (a + c) / 2,
          height,
          (b + d) / 2,
        ),
      )
    const count = Math.ceil(Math.hypot(c - a, d - b) / 0.25)
    for (let k = 0; k <= count; k++)
      guard.push(
        new T.BoxGeometry(0.039, 0.94, 0.039).translate(
          a + ((c - a) * k) / count,
          0.47,
          b + ((d - b) * k) / count,
        ),
      )
  }
  const safety = new T.Mesh(
    mergeGeometries(guard),
    new T.MeshStandardMaterial({ color: rail }),
  )
  safety.name = 'Observatory • retracting guard'
  safety.position.y = 15.5275
  for (const mesh of rooms.children) if(mesh instanceof T.Mesh){
    indexNeighbours(mesh.geometry)
    compactNormals(mesh.geometry)
  }
  root.add(rooms, safety)
  return safety
}
