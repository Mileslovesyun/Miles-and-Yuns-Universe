import {chromium} from 'playwright'
import {writeFileSync as write} from 'node:fs'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1100,height:720}})
p.on('pageerror',e=>console.log('error',e.message))
await p.route('**/assets/index-*.js',async r=>{
 const response=await r.fetch()
 const body=(await response.text()).replace('a.rotation.order=`YXZ`','window.audit={scene:n,update:r,renderer:t,camera:a},a.rotation.order=`YXZ`').replace('e.dataset.ready=`true`','window.readyTime=performance.now(),e.dataset.ready=`true`').replace('Bp.hidden=!0','window.squareTime=performance.now(),Bp.hidden=!0')
 await r.fulfill({response,body})
})
await p.goto('http://127.0.0.1:3000/',{waitUntil:'domcontentloaded'})
await p.waitForSelector('canvas[data-ready=true]',{timeout:150000})
const result=await p.evaluate(()=>{
 const {renderer:r,scene:s}=audit, g=r.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info')
 const materials=new Map(),tex=new Map(),geos=new Set(),objects=[]
 s.updateMatrixWorld(true)
 s.traverse(o=>{
 if(!o.geometry)return
 geos.add(o.geometry)
 let parent=o,zone='world'
 while(parent){if(parent.name==='Castle architecture'){zone='estate';break}if(parent.position.x===35&&parent.position.y===25&&parent.position.z===-245)zone='castle';parent=parent.parent}
 const ids=[]
 for(const m of [o.material].flat()){
 if(!materials.has(m)){
 const maps={}
 for(const [key,t] of Object.entries(m))if(t?.isTexture){
 if(!tex.has(t))tex.set(t,{id:tex.size,src:t.image?.src?.split('/assets/').pop()?.slice(0,85),w:t.image?.width,h:t.image?.height,space:t.colorSpace,mips:t.generateMipmaps})
 maps[key]=tex.get(t).id}
 materials.set(m,{id:materials.size,zone,name:m.name,type:m.type,color:m.color?.getHexString(),rough:m.roughness,metal:m.metalness,em:m.emissive?.getHexString(),intensity:m.emissiveIntensity,side:m.side,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,normal:m.normalScale?.x,maps})}
 ids.push(materials.get(m).id)}
 if(zone!=='world'){o.geometry.computeBoundingBox();const box=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
 objects.push({name:o.name,zone,ids,min:box.min.toArray(),max:box.max.toArray(),triangles:o.isMesh?(o.geometry.index?.count||o.geometry.attributes.position.count)/3:0})}
 })
 return {squareTime,readyTime,device:ext&&g.getParameter(ext.UNMASKED_RENDERER_WEBGL),tone:r.toneMapping,exposure:r.toneMappingExposure,space:r.outputColorSpace,geometryCount:geos.size,materials:[...materials.values()],textures:[...tex.values()],objects}
})
result.browser=b.version()
if(!process.env.EXTRA)write('inspection/runtime.json',JSON.stringify(result,null,2))
console.log(result.device,result.squareTime,result.readyTime,result.materials.length)
const views=process.env.EXTRA?{'inside-pavilion':[53.55,27.1,-239.7,50.2,27.7,-242,85],'spire-detail':[18,43,-229,25.35,44,-240.4,56],'square-telephoto':[0,1.65,-14,36,36,-245,9]}:{
 square:[5,9.5,21,0,5.7,0,60],approach:[30,21.65,-174,36,31,-245,43],entrance:[30,26.65,-233,30,26.95,-239.1,54],close:[28,32,-213,31,35,-238,58],aerial:[101,88,-175,37,23,-233,46],
 front:[39,34,-185,39,32,-245,39],rear:[39,42,-323,39,32,-245,31],left:[-19,38,-245,36,32,-245,43],right:[96,37,-244,39,32,-244,43],
 'main-gable':[35,36,-217,35,36,-239,51],'left-spire':[13,39,-223,25.35,40,-240.4,61],'glass-tower':[56,41,-222,45.3,40,-240.6,50],'glass-room':[52,27.4,-230.5,51.6,28.1,-241,48],
 evening:[72.2,28.6,-167.42,47.85,30.45,-211.05,24.55],'from-square':[0,1.65,-14,35,37,-245,42],
 'inside-hall':[35,26.65,-242,35,27,-251,78],'inside-glass':[51.6,27,-240.5,52,28,-234,80],'inside-dome':[45.3,42,-240.6,44,44,-236,85],
 'inside-west':[25.35,31,-240.4,25.35,31,-235,80]}
const records={}
for(const [key,v] of Object.entries(views)){
 const record=await p.evaluate(async ([v,bench])=>{
 const {renderer:r,scene:s,camera:c,update}=audit
 c.position.set(...v.slice(0,3));c.lookAt(...v.slice(3,6));c.fov=v[6];c.updateProjectionMatrix()
 const g=r.getContext()
 const run=()=>{update(0,false,c,r,'balanced',true);r.info.reset();r.render(s,c)}
 const sync=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4))
 run();sync()
 const times=[]
 if(bench)for(let i=0;i<5;i++){await new Promise(requestAnimationFrame);const t=performance.now();run();const submit=performance.now()-t;sync();times.push([submit,performance.now()-t])}
 return {v,times,counts:{...r.info.render},allocated:{...r.info.memory},img:r.domElement.toDataURL()}
 },[v,!process.env.EXTRA && Object.keys(records).length<5])
 write('screenshots/'+key+'.png',Buffer.from(record.img.split(',')[1],'base64'));delete record.img
 records[key]=record;write(process.env.EXTRA?'inspection/extra.json':'inspection/views.json',JSON.stringify(records,null,2));console.log(key,record.counts.calls,record.times[0])
}
}finally{await b.close()}
