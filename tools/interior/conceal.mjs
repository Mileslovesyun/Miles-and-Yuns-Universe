// Fixed-camera diagnostic. Only the test browser sees survey markers.
import {chromium} from 'playwright'
import {readFileSync,writeFileSync} from 'node:fs'
const out='evidence/interior/01/concealed/'
const views=JSON.parse(readFileSync('docs/interior-audit/inspection/views.json'))
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try {
  const p=await b.newPage({viewport:{width:1100,height:720}})
  p.on('pageerror',console.error)
  await p.route('**/assets/index-*.js',async route=>{
    const response=await route.fetch()
    const body=(await response.text()).replace('a.rotation.order=`YXZ`','window.audit={scene:n,update:r,renderer:t,camera:a},a.rotation.order=`YXZ`')
    await route.fulfill({response,body})
  })
  await p.route('**/three.*.js',route=>route.fulfill({path:'node_modules/three/build/'+route.request().url().split('/').pop(),contentType:'application/javascript'}))
  await p.goto('http://localhost:4317')
  await p.waitForSelector('canvas[data-ready=true]',{timeout:150000})
  const info=await p.evaluate(async()=>{
    const T=await import('/three.module.js')
    const {scene,renderer}=window.audit
    const group=new T.Group()
    group.position.set(35,25,-245)
    scene.add(group)
    const probe=(x,y,z,w,h,d,angle=0)=>{
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:0xff1188,toneMapped:false}))
      m.position.set(x,y,z)
      m.rotation.z=angle
      group.add(m)
    }
    // Survey reservations below the flush cap and behind the intact east facade.
    probe(10.3,14.2,4.4,2.5,2.48,2.5)
    probe(11.85,11.6,4.4,.35,1.35,1.1)
    probe(14.76,1.2,2.1,1.14,2.33,1.55)
    probe(15.8,.55,1,1.3,1,1.3)
    window.markers=group
    const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info')
    return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
  })
  for(const [key,v] of Object.entries({'glass-tower':views['glass-tower'].v,'glass-room':views['glass-room'].v,
    'dome-detail':[53,44,-234,45.3,41.8,-240.6,34],'garden-detail':[59,27,-238,52,26.5,-240.5,46]})){
    for(const show of [false,true]){
      const data=await p.evaluate(([v,show])=>{
        const {scene:s,camera:c,renderer:r,update}=window.audit
        window.markers.visible=show
        c.position.set(...v.slice(0,3));c.lookAt(...v.slice(3,6));c.fov=v[6];c.updateProjectionMatrix()
        update(0,false,c,r,'balanced',true);r.render(s,c);update(0,false,c,r,'balanced',true)
        r.info.reset();r.render(s,c)
        return {img:r.domElement.toDataURL(),stats:{...r.info.render},allocated:{...r.info.memory}}
      },[v,show])
      const id=key+(show?'-probe':'')
      writeFileSync(out+id+'.png',Buffer.from(data.img.split(',')[1],'base64'))
      info[id]={v,stats:data.stats,allocated:data.allocated}
      console.log(id,data.stats.calls)
    }
  }
  writeFileSync(out+'sightlines.json',JSON.stringify(info,null,2))
} finally {await b.close()}
