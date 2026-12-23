import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'vite'
import {fileURLToPath} from 'node:url'
import {meetingPoints} from '../server/meeting-points.mjs'

test('paired meeting positions and both directions of the original outdoor route',async()=>{
  // Bundle the actual read-only route sources in memory, without building the RC.
  const path = relative=>fileURLToPath(new URL(relative,import.meta.url)).replaceAll('\\','/')
  const input=path('../../src/navigation/journey.ts')
  const result=await build({configFile:false,logLevel:'error',resolve:{alias:{'three/addons':path('../node_modules/three/examples/jsm'),three:path('../node_modules/three/build/three.module.js')}},
    plugins:[{name:'expose-walk',transform(code,id){
      if(id===input)return code+`\nexport { clear, groundLevel } from './walk'`
    }}],
    build:{write:false,minify:false,lib:{entry:input,formats:['es']}}})
  const chunk=[result].flat()[0].output.find(x=>x.isEntry)
  const {clear,groundLevel,along,routeLength}=await import('data:text/javascript;base64,'+Buffer.from(chunk.code).toString('base64'))
  for(const {id,slots} of meetingPoints){
    assert.ok(slots[1].x-slots[0].x>1)
    for(const {x,z,y} of slots){
      assert.ok(clear(x,z),id)
      assert.ok(Math.abs(groundLevel(x,z)-y)<.02,id)
    }
  }
  for(const direction of [1,-1]){
    let previous
    for(let d=0;d<=routeLength+.1;d+=.1){
      const p=along(direction>0?d:routeLength-d)
      assert.ok(clear(p.x,p.z),`Blocked at ${p.x},${p.z}`)
      if(previous)assert.ok(Math.abs(previous.y-p.y)<.18)
      previous=p
    }
  }
})
