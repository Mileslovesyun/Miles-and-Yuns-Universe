import { it,expect } from 'vitest'
import * as T from 'three'
import { finishes,interiorFinish,type Finish } from '../src/interior/finishes'

it('isolates interior material samplers and disposal from the exterior',()=>{
  const source=new T.Texture()
  source.flipY=false
  source.repeat.set(3,4)
  let disposed=0
  source.addEventListener('dispose',()=>disposed++)
  for(const name of Object.keys(finishes) as Finish[]){
    const m=interiorFinish(name,{map:source,normalMap:source,roughnessMap:source,metalnessMap:source})
    expect(m.map).not.toBe(source)
    expect(m.map!.colorSpace).toBe(T.SRGBColorSpace)
    for(const map of [m.normalMap,m.roughnessMap,m.metalnessMap]){
      expect(map!.colorSpace).toBe(T.NoColorSpace)
      expect(map!.repeat.x*finishes[name][3]).toBeCloseTo(1)
      expect(map!.flipY).toBe(m.map!.flipY)
    }
    m.dispose()
  }
  expect(disposed).toBe(0)
  expect(source.repeat.toArray()).toEqual([3,4])
  expect(source.flipY).toBe(false)
})

import { splitSlab } from '../src/interior/finishes'
import plates from '../src/interior/plates.json'
it('preserves every surveyed slab triangle and metre-scale UVs',()=>{
  for(const f of plates) for(const [ring,...holes] of f.geometry){
    const outline=(r:number[][])=>r.map(([x,z])=>new T.Vector2(x,-z))
    const shape=new T.Shape(outline(ring))
    shape.holes=holes.map(r=>new T.Path(outline(r)))
    const g=new T.ExtrudeGeometry(shape,{depth:.19,bevelEnabled:false})
      .rotateX(-Math.PI/2).translate(0,f.level-.18,0)
    const {top,rest}=splitSlab(g)
    const {position:p,uv}=top.attributes
    expect(p.count).toBeGreaterThan(0)
    expect(p.count+rest.attributes.position.count).toBe(g.attributes.position.count)
    for(let i=0;i<p.count;i++){
      expect(p.getY(i)).toBeCloseTo(f.level+.01)
      expect(uv.getX(i)).toBe(p.getX(i))
      expect(uv.getY(i)).toBeCloseTo(-p.getZ(i))
    }
  }
})

import { projectFinish } from '../src/interior/finishes'
it('projects every face of a metre cube with consistent texture density',()=>{
  const g=new T.BoxGeometry().toNonIndexed()
  projectFinish(g)
  const uv=g.getAttribute('uv')
  for(let i=0;i<uv.count;i+=3){
    const p=[0,1,2].map(k=>new T.Vector2(uv.getX(i+k),uv.getY(i+k)))
    expect(p[1].sub(p[0]).cross(p[2].sub(p[0]))).toBeCloseTo(1)
  }
})

it('runs grain along the length of horizontal beams and vertical posts',()=>{
  for(const axis of [0,1,2]){
    const dims=[.12,.12,.12]
    dims[axis]=3
    const g=new T.BoxGeometry(...dims).toNonIndexed()
    projectFinish(g,true)
    const {position,uv}=g.attributes
    for(let i=0;i<position.count;i+=3){
      const span=(attr:T.BufferAttribute|T.InterleavedBufferAttribute,k:number)=>
        Math.max(...[0,1,2].map(j=>Math.abs(attr.getComponent(i+j,k)-attr.getComponent(i,k))))
      if(span(position,axis)>2) expect(span(uv,1)).toBeCloseTo(3)
    }
  }
})

import { bedroomDoors } from '../src/interior/bedroom'
import { Portal } from '../src/interior/portals'
it('covers the bedroom backing and restores the full B18 passage on opening',()=>{
  const door=new Portal('B18',0,4.175,7.41,2.34)
  const room=new T.Group()
  const sync=bedroomDoors(room,door,new Map(['walnut','agedGold'].map(k=>[k as Finish,interiorFinish(k as Finish)])))
  for(const target of [0,1,0]){
    door.target=target
    door.update(1)
    sync()
    room.updateMatrixWorld()
    for(const x of [-1.169,-.4,0,.4,1.169]){
      const ray=new T.Raycaster(new T.Vector3(x,5.6,6),new T.Vector3(0,0,1),0,1.4)
      expect(ray.intersectObject(room).length>0).toBe(target===0)
    }
  }
})

import { readFileSync } from 'node:fs'
import { vi } from 'vitest'
import { architecturalMaterials, loadFinishes } from '../src/interior/finishes'
it('ships all finish pairs and loads furnishing textures only on demand',async()=>{
  const loader=vi.spyOn(T.TextureLoader.prototype,'loadAsync').mockImplementation(async url=>{
    const png=readFileSync('public'+url)
    expect(png.readUInt32BE(16)).toBe(512)
    expect(png.readUInt32BE(20)).toBe(512)
    return new T.Texture()
  })
  try{
    const built=await architecturalMaterials()
    expect(built.has('velvet')).toBe(true)
    expect(loader).toHaveBeenCalledTimes(18)
    const loose=(Object.keys(finishes) as Finish[]).filter(name=>!built.has(name))
    expect(loose.sort()).toEqual(['bookCloth','ceramic','leather','linen','paper','upholstery'])
    const items=await loadFinishes([...loose,'linen'])
    expect(loader).toHaveBeenCalledTimes(30)
    for(const m of [...built.values(),...items.values()]) m.dispose()
  }finally{loader.mockRestore()}
})

import { Residence } from '../src/interior/walk'
it('protects both fixed B18 jambs while allowing passage between open leaves',()=>{
  const visitor=new Residence()
  const door=visitor.doors.find(d=>d.id==='B18')!
  for(const target of [0,1,0]){
    door.target=target
    door.update(1)
    for(const side of [-1,1]){
      expect(visitor.valid(side*1.245,6.70,4.15)).toBeUndefined()
      expect(visitor.valid(side*1.172,6.728,4.15)).toBeUndefined()
    }
    if(target) for(const z of [6.72,7.06,7.41,7.75])
      expect(visitor.valid(0,z,4.15)).toBeDefined()
  }
})
