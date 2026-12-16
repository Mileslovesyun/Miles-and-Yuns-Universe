// Node 24. Read the original TS modules through a process-local loader only.
import {registerHooks,stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
globalThis.location={search:''}
globalThis.samples=[]
globalThis.boxes=[]
registerHooks({
 resolve(id,ctx,next){return next(id.startsWith('./') && ctx.parentURL?.endsWith('estate.ts')?id+'.ts':id,ctx)},
 load(url,ctx,next){
 if(!url.endsWith('.ts'))return next(url,ctx)
 let s=readFileSync(new URL(url),'utf8')
 if(url.endsWith('/estate.ts'))s=s.replace('    arch(x, y - 0.1',`    samples.push({line:new Error().stack.split('\\n').slice(2,4),x,y,z,w,h,door,m:origin.toArray()})
    arch(x, y - 0.1`).replace('    batches.set(c, b)',`    const q=b.at(-1);q.computeBoundingBox();const t=q.boundingBox
    if(t.max.y>0 && t.min.z<13 && (t.max.x-t.min.x>1.8 || t.max.y>19 || t.max.z-t.min.z>2.1))boxes.push({type:g.type,c:c.toString(16),min:t.min.toArray(),max:t.max.toArray()})
    batches.set(c, b)`)
 return {format:'module',shortCircuit:true,source:stripTypeScriptTypes(s)}
 }})
const {estate}=await import('../../../src/world/estate.ts')
estate(new T.Group())
writeFileSync('inspection/detectors.json',JSON.stringify({samples,boxes}))
console.log(samples.length,boxes.length,samples[0])
