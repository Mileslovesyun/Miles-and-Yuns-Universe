import {it,expect} from 'vitest'
import {layout,blockedByFurniture} from '../src/interior/layout'
import {contains} from '../src/interior/graph'
import plates from '../src/interior/plates.json'
it('places solid furniture on real slabs without overlapping other pieces',()=>{
  const errors:string[]=[]
  layout.forEach(([name,x,y,z,w,d,,q=0],i)=>{
    const a=(q%2?d:w)/2,b=(q%2?w:d)/2
    const plate=plates.find(p=>p.level===y)!
    for(const u of [-1,0,1]) for(const v of [-1,0,1])
      if(!plate.geometry.some(g=>contains(x+u*a,z+v*b,g)))errors.push([name,x,y,z,u,v].join())
    if(name==='rug')return
    expect(blockedByFurniture(x,z,y)).toBe(true)
    for(const [other,X,Y,Z,W,D,,Q=0] of layout.slice(i+1))
      if(other!=='rug'&&y===Y&&Math.abs(x-X)<a+(Q%2?D:W)/2-.001&&Math.abs(z-Z)<b+(Q%2?W:D)/2-.001)
        errors.push(name+' at '+x+' overlaps '+other)
  })
  expect(errors).toEqual([])
})

import {modelPiece} from '../src/interior/furniture'
import * as T from 'three'
it('keeps rendered pieces within their contact envelopes',()=>{
  const errors:string[]=[]
  for(const piece of layout){
    const [kind,x,y,z,w,d,h,q=0]=piece
    const bounds=new T.Box3()
    modelPiece(piece,g=>{
      g.computeBoundingBox()
      bounds.union(g.boundingBox!)
    })
    const {min,max}=bounds
    const dx=Math.max(max.x-x,x-min.x)-(q%2?d:w)/2
    const dz=Math.max(max.z-z,z-min.z)-(q%2?w:d)/2
    const dy=Math.max(max.y-y-.011-h,y+.011-min.y)
    if(Math.max(dx,dy,dz)>.002)errors.push([kind,dx.toFixed(3),dy.toFixed(3),dz.toFixed(3)].join())
  }
  expect([...new Set(errors)]).toEqual([])
})

import {Residence} from '../src/interior/walk'
import {fixtures} from '../src/interior/fixtures'
import {nearbyAction} from '../src/interior/actions'
it('offers each pendant control from a reachable point on the correct floor',()=>{
  const house=new Residence()
  house.ready=true
  for(const [x,top,z] of fixtures){
    const y=top<4?0:top<8?4.15:7.3
    const circuit=y===0?0:y===4.15?1:2
    let found=false
    for(let i=-5;i<=5&&!found;i++)for(let j=-5;j<=5;j++){
      const a=x+i*.25,b=z+j*.25
      const p=new T.Vector3(35+a,26.65+y,-245+b)
      if(house.valid(a,b,y)===y&&!house.near(p)&&nearbyAction(p)?.circuit===circuit){
        found=true
        break
      }
    }
    expect(found,[x,top,z].join()).toBe(true)
  }
})
it('distinguishes both galleries and the letter table and rejects other floors',()=>{
  const house=new Residence()
  house.ready=true
  for(const [x,z,item] of [[-.55,-6.67,'west'],[2.89,-6.67,'east'],[-.15,-10.23,'letters']] as const){
    const p=new T.Vector3(35+x,30.8,-245+z)
    expect(house.valid(x,z,4.15)).toBe(4.15)
    expect(house.near(p)).toBeUndefined()
    expect(nearbyAction(p)?.item).toBe(item)
    p.y-=4.15
    expect(nearbyAction(p)?.item).toBeUndefined()
  }
})
