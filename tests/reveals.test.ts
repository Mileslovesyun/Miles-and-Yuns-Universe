import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { it, expect } from 'vitest'
import { memoryPanels, reveals, windowCases } from '../src/interior/reveals'
import inventory from '../docs/interior-audit/WINDOW_DOOR_INVENTORY.json'
import { makePortals } from '../src/interior/portals'

it('matches surveyed sill heights and axes and backs every recess',()=>{
  const group=new T.Group()
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
  windowCases(g=>group.add(new T.Mesh(g,mat)))
  expect(reveals).toHaveLength(10)
  for(const {id,x,y,z,angle} of reveals){
    const w=inventory.windowsAndDoors.find(w=>w.id==='W'+String(id).padStart(3,'0'))!
    expect(y).toBe(w.localBase[1])
    const n=new T.Vector3(Math.sin(angle),0,Math.cos(angle))
    const tangent=new T.Vector3(n.z,0,-n.x)
    const sill=new T.Vector3(x,y,z)
    expect(sill.clone().sub(new T.Vector3().fromArray(w.localBase)).dot(tangent)).toBeCloseTo(0)
    for(const u of [-.58,-.3,0,.3,.58]) for(const v of [.02,1.1,2.1]){
      const p=sill.clone().addScaledVector(tangent,u).addScaledVector(n,.5)
      p.y+=v
      const hits=new T.Raycaster(p,n.clone().negate()).intersectObject(group)
      expect(hits[0].distance).toBeGreaterThan(.459)
      expect(hits[0].distance).toBeLessThan(.6)
    }
  }
})
it('retracts B15 linings clear of the passage and returns to rest',()=>{
  const g=new T.Group()
  const slides=memoryPanels(g,mergeGeometries)
  const door=makePortals().find(d=>d.id==='B15')!
  for(const target of [1,0]){
    door.target=target
    door.update(1)
    for(const slide of slides) slide(door.t)
    const left=new T.Box3().setFromObject(g.children[0])
    const right=new T.Box3().setFromObject(g.children[1])
    expect(right.min.x-left.max.x).toBeCloseTo(target*door.width)
    expect(door.blocks(0,0)).toBe(!target)
  }
})

import { nearWindow } from '../src/interior/reveals'
import { Residence } from '../src/interior/walk'

it('keeps the visitor off window faces and around sill corners',()=>{
  expect(new Residence().valid(17.474,.444,0)).toBeUndefined()
  for(const {x,y,z,angle} of reveals){
    const check=(u:number,v:number)=>nearWindow(x+Math.sin(angle)*v+Math.cos(angle)*u,
      z+Math.cos(angle)*v-Math.sin(angle)*u,y<4?0:4.15)
    expect(check(0,.389)).toBe(true)
    expect(check(0,.391)).toBe(false)
    for(const s of [-1,1]){
      expect(check(s*.835,.28)).toBe(true)
      expect(check(s*.855,.30)).toBe(false)
    }
  }
})
