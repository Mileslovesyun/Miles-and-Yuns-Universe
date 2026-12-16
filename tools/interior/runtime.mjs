// Stage 1 trace only, never modify production modules.
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import assert from 'node:assert/strict'
globalThis.location={search:''}
const bays=[], bands=[]
let bay=null
globalThis.startBay=()=>{bay=new T.Box3();bays.push(bay)}
globalThis.endBay=()=>{bay=null}
globalThis.measure=(q,type)=>{
  q.computeBoundingBox()
  const {min,max}=q.boundingBox
  if(bay)bay.union(q.boundingBox)
  else if(type==='CylinderGeometry' && min.y>=0 && max.x-min.x>4 && max.z-min.z>4 && max.z<10)
    bands.push([min.toArray(),max.toArray()])
}
registerHooks({
 resolve(id,ctx,next){return next(id.startsWith('./') && ctx.parentURL?.endsWith('estate.ts')?id+'.ts':id,ctx)},
 load(url,ctx,next){
  if(!url.endsWith('.ts'))return next(url,ctx)
  let s=readFileSync(new URL(url),'utf8')
  if(url.endsWith('/estate.ts'))s=s.replace('    arch(x, y - 0.1','    startBay();arch(x, y - 0.1')
    .replace('    batches.set(c, b)','    measure(b.at(-1),g.type);batches.set(c, b)')
    .replace('  }\n  function turret','    endBay()\n  }\n  function turret')
  return {format:'module',shortCircuit:true,source:stripTypeScriptTypes(s)}
 }})
const {estate}=await import('../../src/world/estate.ts')
estate(new T.Group())
assert.equal(bays.length,107)
const inventory=JSON.parse(readFileSync('docs/interior-audit/WINDOW_DOOR_INVENTORY.json')).windowsAndDoors
const trim=bays.map(({min,max},i)=>{
  const {id,localBase}=inventory[i]
  assert(Math.abs(min.y-localBase[1]+.175)<.002 && min.x<localBase[0] && min.z<localBase[2] && max.x>localBase[0] && max.z>localBase[2],id)
  return {id,min:min.toArray(),max:max.toArray()}
})
writeFileSync('evidence/interior/01/runtime.json',JSON.stringify({trim,bands},null,2))
console.log(trim.length,"openings",bands.length,"bands")
