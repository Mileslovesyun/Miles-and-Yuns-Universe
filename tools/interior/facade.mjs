// Production bundle instrumentation is local to the test browser. Fixed
// diagnostic cameras are separate from inspect.mjs's continuous player walk.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const out =
  (process.env.MOONPINE_EVIDENCE || 'evidence/interior/02/recheck') + '/'
mkdirSync(out, { recursive: true })
const views = {}
for (const file of ['views', 'extra'])
  Object.assign(
    views,
    JSON.parse(
      readFileSync('docs/interior-audit/inspection/' + file + '.json'),
    ),
  )
// The old audit's enclosed inside-hall and inside-west poses are inside
// previously solid walls. Only compare exterior and glazed views at rest.
const controls = Object.keys(views).filter(
  (k) => !['inside-hall', 'inside-west'].includes(k),
)
assert.equal(controls.length, 20)
const poses = {
  upper: [-3, 10.45, -3.1, 1.2, 10.45, -9.4],
  ridge: [0, 10.45, 6, 0, 12.7, 0.4],
  attic: [0.8, 14.15, -0.95, 0.8, 14.15, -9],
  'attic-return': [0.8, 14.15, -9, 0.8, 14.15, -0.95],
  'west-top': [-9.65, 17.02, 3.82, -9.65, 16.7, 5.38],
  'west-return': [-9.8, 17.02, 3.835, -9.47, 15.37, 4.6],
  'upper-landing': [-3, 5.8, -3.1, 1, 6, -1],
  'winter-in': [14.76, 1.65, 1.95, 14.76, 2.05, 6, 'W087'],
  'winter-out': [14.76, 1.97, 4.4, 14.76, 1.7, 1, 'W087'],
  'dome-open': [8.55, 17.1775, 3.94, 10.3, 15.55, 4.4, 'Dome'],
  'dome-stair': [10.3, 16, 3.62, 8.5, 17, 4, 'Dome'],
  'balcony-north': [1.2, 5.8, -11, 1.2, 5.6, -14, 'B15'],
  'balcony-south': [0, 10.45, 6, 0, 10.15, 8, 'B20'],
}
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ hasTouch:!!process.env.ACTIONS, viewport: { width: 1100, height: 720 } })
  const errors = []
  p.on('console', m => { if (m.type() === 'error') {
    errors.push(m.text())
    console.error(m.text())
  }})
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/assets/index-*.js', async (route) => {
    const response = await route.fetch()
    const source = await response.text()
    const names = source.match(
      /(\w+)=new \w+\(\{canvas:\w+,antialias:!0\}\).*?\{scene:(\w+),update:(\w+),loadCastle:/s,
    )
    const house = source.match(/\.dataset.room=(\w+)\.room/)
    if (!names || !house) throw Error('Unable to identify scene bindings')
    const body = source.replace(
      /(\w+)\.rotation.order=`YXZ`/,
      'window.audit={scene:' +
        names[2] +
        ',update:' +
        names[3] +
        ',renderer:' +
        names[1] +
        ',house:()=>' +
        house[1] +
        ',camera:$1},$&',
    )
    await route.fulfill({ response, body })
  })
  await p.goto(
    (process.env.MOONPINE_URL || 'http://localhost:4317') + '/?interior&still'+(process.env.ACTIONS?'&castle&walk=garden':''),
  )
  await p.waitForSelector('canvas[data-ready=true]', { timeout: 180000 })
  if(process.env.QUICK_LOOK){
    assert(process.env.POSES_ONLY)
    await p.evaluate(()=>window.audit.renderer.setPixelRatio(.55))
  }
  const shoot = async (key, v) => {
    const data = await p.evaluate(([v,quick]) => {
      const { scene: s, camera: c, renderer: r, update } = window.audit
      c.position.set(...v.slice(0, 3))
      c.lookAt(...v.slice(3, 6))
      c.fov = v[6]
      c.updateProjectionMatrix()
      update(0, false, c, r, quick?'low':'balanced', true)
      r.info.reset()
      r.render(s, c)
      return [r.domElement.toDataURL(), r.info.render.calls, r.info.memory.geometries, r.info.memory.textures]
    }, [v,!!process.env.QUICK_LOOK])
    writeFileSync(out + key + '.png', Buffer.from(data[0].split(',')[1], 'base64'))
    console.log(key, 'calls, geometries, textures', ...data.slice(1))
  }
  if (process.env.CONTROLS_ONLY) {
    await p.evaluate(()=>window.audit.house().reset())
  } else if (process.env.ARCH_CHECK) {
    await p.evaluate(() => {
      const h = window.audit.house()
      h.doors[0].target = 1
      h.tick(1)
      window.audit.renderer.shadowMap.needsUpdate = true
    })
    if(process.env.RESIDENCE){
      const tour=JSON.parse(readFileSync("tools/interior/residence.json","utf8"))
      for(const [key,[,x,y,z,u,w,q]] of Object.entries(tour)){
        if(process.env.ACTIONS && !['salon','study'].includes(key))continue
        await shoot(key,[35+x,25+y,z-245,35+u,25+w,q-245,72])
      }
      if(process.env.ACTIONS){
        const pose=async(x,y,z)=>p.evaluate(([x,y,z])=>{
          const {camera,house}=window.audit
          if(house().valid(x,z,y)===undefined)throw Error('Invalid interaction pose '+[x,y,z])
          camera.position.set(35+x,26.65+y,z-245)
          camera.lookAt(35+x,27+y,3+z-245)
        },[x,y,z])
        const action=p.locator('#door')
        await pose(-5,0,2.4)
        await p.waitForFunction(()=>document.querySelector('#door').textContent.includes('lights off'))
        await p.keyboard.press('e')
        await p.waitForFunction(()=>document.querySelector('#door').textContent.includes('lights on'))
        await shoot('off',[30,26.65,-242.6,30,27,-239.6,65])
        await action.tap()
        await p.waitForFunction(()=>document.querySelector('#door').textContent.includes('lights off'))
        await shoot('on',[30,26.65,-242.6,30,27,-239.6,65])
        assert(!readFileSync(out+'on.png').equals(readFileSync(out+'off.png')))
        for(const [x,z,expected] of [[-.55,-6.67,'West'],[2.89,-6.67,'East'],[-.15,-10.23,'Letters']]){
          await pose(x,4.15,z)
          console.log(expected,await p.evaluate(()=>window.audit.house().action(window.audit.camera.position)))
          await p.waitForFunction(()=>!document.querySelector('#door').hidden && document.querySelector('#door').textContent.includes('Inspect'))
          await action.tap()
          await p.locator('#memory').waitFor()
          assert((await p.textContent('#memory-title')).startsWith(expected))
          await p.locator('#memory button').tap()
          console.log(expected,'inspection opened and dismissed')
        }
      }
    } else
    for (const [key, v] of Object.entries({
      'upper-join': [1.1,8.95,-7.45,1,10.3,-4.8],
      'library-reverse': [-2.9,10.45,-3.1,1,10.35,-4.8],
      'stone': [-4.96,1.65,5.02,-5.2,.5,2.25],
      'parquet': [-2.1,5.8,1.82,2.36,5.34,4.62],
      'archive': [1.15,14.15,-8.68,1.2,14.6,-11.7],
      'ridge-study': [.82,14.15,.1,0,14.8,6.4],
      'tower-study': [-9.8,17.02,3.84,-9.65,15.6,4.7],
      'east-windows': [14.42,1.65,-1.61,17.825,1.84,-1.55],
      'private-windows': [13.2,5.8,-5.1,13.2,5.6,-8.4],
      'west-windows': [-5.9,5.8,-2.31,-9.2,5.55,-2.22],
      'spiral': [-9.8,17.02,3.835,-9.47,15.37,4.6],
      'balcony-view': [1.2,5.8,-9.6,1.2,5.6,-12.7],
      'threshold': [1.2,5.8,-9.6,1.2,5.6,-12.7],
      'salon': [-1.15,1.65,1.96,0,1.9,7],
      'hearth': [5.22,1.65,-4.15,6.63,1.85,-8.56],
      'bedroom': [-1.94,5.8,3.12,2.86,6.05,4.42],
      ...(process.env.B18_CHECK ? {'doors':[0,5.8,4.42,0,5.32,7.2],'open':[0,5.8,4.42,0,5.32,7.2]} : {}),
      'keepsakes': [1.2,5.8,-8.56,1.2,5.68,-11.7],
      'supper': [5.52,1.65,-2.4,5.5,2.46,3.55],
      'arcade': [-3.8,1.65,2.7,-9.2,1.95,-.7],
      'arrival': [-5,1.65,5.15,-5.15,1.98,.2],
      'vault': [-5,1.65,4.88,-5.19,3.68,2.22],
      'grand': [-5.2,1.65,-1.4,.7,2.24,-1.95],
      'return': [-3.7,5.8,-3.12,1.8,6.1,-1.5],
      'hall-east': [-6.2, 1.65, 3.3, -2.85, 1.81, 2.4],
      'memory': [1.2, 5.8, -5.46, 1.2, 5.8, -9.4],
      'library': [1.1, 8.95, -7.45, 1, 8.95, -4.8],
      'dining': [5.7, 1.65, 0.5, 5.7, 1.65, -3.2],
    })) {
      if(process.env.PENDANTS && !['arrival','salon','bedroom','return','keepsakes','supper'].includes(key)) continue
      if(process.env.B18_CHECK && !['bedroom','doors','open'].includes(key)) continue
      if(key==='open') await p.evaluate(()=>{ const h=window.audit.house(); h.doors.find(d=>d.id==='B18').target=1; h.tick(1) })
      if (process.env.FINISH_ONLY && !['grand','vault','salon','bedroom','memory','upper-join'].includes(key)) continue
      if (process.env.FLOOR_ONLY && !['stone','parquet','salon','memory'].includes(key)) continue
      if (process.env.SHELF_ONLY && !["upper-join","library-reverse","library"].includes(key)) continue
      if (process.env.JOIN_CHECK && !['east-windows','private-windows','west-windows','spiral','balcony-view','threshold','upper-join'].includes(key)) continue
      if (process.env.SUITES_ONLY && !['archive','ridge-study','tower-study','salon','hearth','bedroom','keepsakes','supper'].includes(key)) continue
      if (process.env.STAIR_ONLY && !['grand','return'].includes(key)) continue
      if(key==='balcony-view'||key==='threshold') await p.evaluate(open=>{
        const h=window.audit.house()
        h.doors.find(d=>d.id==='B15').target=open?1:0
        h.tick(1)
      },key==='balcony-view')
      const [x,y,z,u,w,q] = v
      await shoot(key,[35+x,25+y,z-245,35+u,25+w,q-245,75])
    }
  } else if (process.env.CLOCK_CHECK) {
    const preset = async h => p.selectOption('#preset', String(h), {force:true})
    const door = async id => p.evaluate(id => {
      const h = window.audit.house()
      for (const d of h.doors) d.target = d.id === id ? 1 : 0
      h.tick(1)
      window.audit.renderer.shadowMap.needsUpdate = true
    }, id)
    await p.click('#options')
    await p.locator('#hour').fill('812')
    assert.equal(await p.textContent('#clock'), '13:32')
    await shoot('manual', views.front.v)
    for (const h of [12,17,23,18]) {
      await preset(h)
      assert.equal(await p.textContent('#clock'), h+':00')
      await door('')
      await shoot(h+'-front', views.front.v)
      await door('D051')
      await shoot(h+'-hall', [30,26.65,-240.5,30,26.65,-245,70])
      if(process.env.LIGHT_CHECK){
        await shoot(h+'-reading',[36,33.95,-252.45,36,34.35,-249.8,72])
        await shoot(h+'-salon',[33.85,26.65,-243.04,35,26.7,-238,72])
        if(h===18){
          await shoot('bedroom',[33.06,30.8,-241.88,37.86,31.05,-240.58,75])
          await shoot('turn',[31.3,30.8,-248.12,36.8,31.1,-246.5,75])
        }
        await shoot(h+'-glass',views['glass-room'].v)
        await shoot(h+'-tower',views['glass-tower'].v)
      }
      if (h===12 || h===23 || process.env.LIGHT_CHECK) {
        await door('Dome')
        await shoot(h+'-dome', views['inside-dome'].v)
        await door('W087')
        await shoot(h+'-garden', views['inside-pavilion'].v)
      }
    }
    await p.keyboard.press('Escape')
  } else {
  // Exercise the complete derivative before the comparison. Every leaf must
  // return to rest and the original closed view must survive the round trip.
  for (const [key, [x, y, z, u, w, q, id = 'D051']] of Object.entries(poses)) {
    await p.evaluate((id) => {
      const h = window.audit.house()
      for (const d of h.doors) d.target = d.id === id ? 1 : 0
      h.tick(1)
      window.audit.renderer.shadowMap.needsUpdate = true
    }, id)
    await shoot(key, [35 + x, 25 + y, z - 245, 35 + u, 25 + w, q - 245, 75])
  }
  }
  await p.evaluate(() => {
    const h = window.audit.house()
    for (const d of h.doors) d.target = 1
    h.tick(1)
    for (const d of h.doors) d.target = 0
    h.tick(1)
    window.audit.renderer.shadowMap.needsUpdate = true
  })
  if (!process.env.POSES_ONLY)
    for (const key of controls) await shoot(key, views[key].v)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
