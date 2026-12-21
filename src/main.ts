import { names, winterLabel } from './navigation/presentation'
import { ShadowRefresh } from './core/refresh'
import { circuits } from './core/daylight'
import { journeyView, routeLength, placeName } from './navigation/journey'
import './style.css'
import * as T from 'three'
import { createScene } from './core/scene'
import { castleViews } from './castleViews'
import { groundLevel } from './navigation/walk'
import { Visitor } from './navigation/visitor'
const views: [string, number, number, number, number, number, number][] = [
  ['Central Square', 5, 9.5, 21, 0, 5.7, 0],
  ['Arrival street', 0, 1.65, 34, 0, 5, 0],
  ['Tree circle', 5, 1.65, 15, 0, 5, 0],
  ['Christmas market', 9, 1.65, 9, 14, 2, -1],
  ['Castle sightline', 0, 1.65, -14, 35, 36, -245],
  ['Village gateway', 0, 1.65, -35, 0, 5, 0],
  ['Gingerbread Bakery', -13, 1.65, -11.8, -16, 5, -21],
  ['Clockmaker', 9, 1.65, -15, 21, 5.7, -14],
  ['Cocoa stand', 10, 1.65, 4, 13.6, 1.55, 3],
  ['Snow by the square', -4.8, 1.65, 16.8, -6, 1.2, 13],
]
const el = (s: string) => document.querySelector<HTMLElement>(s)!
const status = el('#status')
async function init() {
  const visitor = new Visitor()
  const action = el('#door')
  const touch = matchMedia('(pointer: coarse)').matches
  const walkHint = touch
    ? 'Hold the pad to walk · Drag to look'
    : 'WASD or pad to move · Drag or ← → to turn'
  let house: typeof import('./interior/walk').house | undefined
  const canvas = document.querySelector('canvas')!
  canvas.tabIndex = -1
  const focusWalk = () => canvas.focus({ preventScroll: true })
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.info.autoReset = false
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const { scene, update, loadCastle, setHour } = await createScene()
  const camera = new T.PerspectiveCamera(60, 1, 0.08, 800)
  camera.rotation.order = 'YXZ'
  const map = new T.OrthographicCamera(-50, 50, 50, -50, 0.1, 800)
  map.position.set(0, 100, 0)
  map.up.set(0, 0, -1)
  map.lookAt(0, 0, 0)
  const shadows = new ShadowRefresh()
  const params = new URLSearchParams(location.search)
  let atCastle = params.has('castle')
  let index = 0,
    plan = false,
    walking = false,
    dirty = true
  const keys = new Set<string>()
  const held = new Map<number, string>()
  const dialog = document.querySelector('dialog')!
  const quality = document.querySelector<HTMLSelectElement>('#quality')!
  const snow = document.querySelector<HTMLInputElement>('#snow')!
  const reduce = document.querySelector<HTMLInputElement>('#reduce')!
  const progress = document.querySelector<HTMLInputElement>('#progress')!
  reduce.checked = matchMedia('(prefers-reduced-motion: reduce)').matches
  let guided = false,
    paused = false,
    direction = 1,
    travelled = 0
  function pause(on: boolean) {
    paused = on
    el('#pause').textContent = on ? 'Resume' : 'Pause'
  }
  function showGuide(on: boolean) {
    guided = on
    document.body.classList.toggle('travelling', on)
    el('#travel').hidden = !on
    el('#steps').hidden = on || !walking
    if (!on && walking) {
      el('h1').textContent = 'Explore on foot'
      el('#hint').textContent = walkHint
    }
  }
  function tourFrame() {
    const distance = direction === 1 ? travelled : routeLength - travelled
    const { p, target } = journeyView(distance, direction)
    camera.position.copy(p)
    camera.lookAt(target)
    const name = placeName(p.z)
    if (el('h1').textContent !== name) el('h1').textContent = name
    progress.value = String(Math.round((1000 * travelled) / routeLength))
    const remaining = Math.ceil(routeLength - travelled)
    el('#hint').textContent =
      (direction > 0 ? 'To Moonpine Castle' : 'To Central Square') +
      ' · ' +
      remaining +
      ' m'
    progress.setAttribute(
      'aria-valuetext',
      name + ', ' + remaining + ' metres to go',
    )
    dirty = true
    if (travelled >= routeLength) {
      atCastle = direction > 0
      index = 0
      setLocation()
      showGuide(false)
      el('h1').textContent = atCastle ? 'Moonpine Castle' : 'Central Square'
    }
  }
  function startJourney() {
    direction = atCastle ? -1 : 1
    select(index, 'walk')
    showGuide(true)
    pause(reduce.checked)
    travelled = 0
    tourFrame()
  }
  el('#pause').onclick = () => pause(!paused)
  progress.onpointerdown = () => pause(true)
  progress.oninput = () => {
    pause(true)
    travelled = (routeLength * progress.valueAsNumber) / 1000
    tourFrame()
  }
  el('#free').onclick = () => {
    showGuide(false)
    focusWalk()
  }
  if (touch) el('dialog p').textContent =
    'Hold the pad to walk and drag with a second finger to look around. Tap the door button near a doorway.'
  dialog.onclose = focusWalk
  el('#journey').onclick = startJourney
  el('#options').onclick = () => {
    if (guided) pause(true)
    keys.clear()
    held.clear()
    dialog.showModal()
  }
  const preset = document.querySelector<HTMLSelectElement>('#preset')!
  const hour = document.querySelector<HTMLInputElement>('#hour')!
  function changeTime(minutes: number) {
    hour.value = String(minutes)
    const time = minutes / 60
    preset.value = [12, 17, 18, 23].includes(time) ? String(time) : ''
    const label = [Math.floor(time), minutes % 60]
      .map(n => String(n).padStart(2, '0')).join(':')
    el('#clock').textContent = label
    hour.setAttribute('aria-valuetext', label)
    if (!walking && !plan) el('#tag').textContent = winterLabel(minutes)
    setHour(time)
    dirty = true
  }
  hour.oninput = () => changeTime(hour.valueAsNumber)
  preset.onchange = () => changeTime(Number(preset.value) * 60)
  dialog.onchange = () => {
    renderer.shadowMap.enabled = quality.value !== 'low'
    renderer.shadowMap.needsUpdate = true
    resize()
  }
  function setLocation() {
    const url = new URL(location.href)
    for (const k of ['view', 'walk', 'tour']) url.searchParams.delete(k)
    if (atCastle) url.searchParams.set('castle', '1')
    else url.searchParams.delete('castle')
    history.replaceState(null, '', url)
    document.body.classList.toggle('castle', atCastle)
    el('#location').textContent = atCastle ? 'Village' : 'Castle'
  }
  let garden = false
  function select(i: number, mode = 'view') {
    keys.clear()
    held.clear()
    visitor.reset()
    if (house?.doors.some(d=>d.t>0)) renderer.shadowMap.needsUpdate = true
    shadows.reset()
    house?.reset()
    garden = mode === 'garden'
    plan = mode === 'plan'
    focusWalk()
    walking = mode === 'walk' || garden
    showGuide(false)
    el('#journey').textContent = atCastle ? 'Walk to village' : 'Walk to castle'
    const total = atCastle ? castleViews.length : views.length
    index = ((i % total) + total) % total
    const study = atCastle ? castleViews[index] : null
    const [name, x, y, z, a, b, c] = views[study ? 0 : index]
    camera.fov = walking ? 60 : (study?.fov ?? 60)
    camera.updateProjectionMatrix()
    camera.position.set(x, y, z)
    camera.lookAt(a, b, c)
    if (study) {
      camera.position.set(...study.eye)
      if (walking && study.walkAt) {
        const [wx, wz] = study.walkAt
        camera.position.set(wx, groundLevel(wx, wz) + 1.65, wz)
      }
      // A forward walk from the bridge, pond or stair should reach the door.
      const onAxis = camera.position.x === 30 && camera.position.z >= -218
      if (garden) {
        camera.position.set(30, 26.65, -232.4)
        camera.lookAt(50, 27.4, -232.4)
      } else if (walking && index >= 7 && index <= 9)
        camera.lookAt(36, 30, -245)
      else if (walking && (study.walkAt || onAxis))
        camera.lookAt(30, 27.5, -239)
      else camera.lookAt(...study.target)
    }
    map.position.set(atCastle ? 38 : 0, 125, atCastle ? -218 : 0)
    map.lookAt(map.position.x, 0, map.position.z)
    document.body.classList.toggle('castle', atCastle)
    el('#location').textContent = atCastle ? 'Village' : 'Castle'
    el('#location').hidden = walking
    el('#plan').hidden = walking
    resize()
    el('h1').textContent = plan
      ? atCastle
        ? 'Castle grounds'
        : 'Central Square'
      : walking
        ? 'Explore on foot'
        : (study?.name ?? name)
    el('#hint').textContent = plan
      ? atCastle
        ? 'North up　·　36 m bridge　·　5 m ascent'
        : 'North up　·　42 m square　·　8 m arrival street'
      : walking
        ? 'WASD to walk　·　Drag to look　·　Shift to hurry　·　Esc to exit'
        : touch ? 'Drag to look · Tap the arrows for more views'
                : 'Drag to look around　·　Use ← → to change view'
    el('#tag').textContent = plan
      ? 'MOONPINE  /  SITE PLAN'
      : walking
        ? 'MOONPINE  /  WALKTHROUGH'
        : winterLabel(hour.valueAsNumber)
    el('#switcher').hidden = plan || walking
    el('#routes').hidden = plan || walking
    el('#garden').hidden = !atCastle || plan || walking
    el('#steps').hidden = !walking
    document.body.classList.toggle('walking', walking)
    if (walking) {
      el('h1').textContent = garden ? 'Garden walk' : 'Explore on foot'
      el('#hint').textContent = walkHint
    }
    el('#count').textContent =
      String(index + 1).padStart(2, '0') + ' / ' + total
    el('#plan').lastChild!.textContent = plan ? 'Views' : 'Site plan'
    el('#walk').lastChild!.textContent = walking ? 'Exit walk' : 'Walk'
    dirty = true
  }
  function resize() {
    renderer.setPixelRatio(
      Math.min(
        quality.value === 'low' ? 0.75 : quality.value === 'high' ? 2 : 1.5,
        walking ? (software ? 0.65 : 1) : 2,
        devicePixelRatio,
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    if (atCastle && !walking) {
      const wide = castleViews[index].fov
      // Reserve header space above the glass crown on the castle overview.
      const headroom =
        index === 0
          ? (innerWidth < 1280 ? 0.45 : 0.49) / Math.max(0.3, 0.5 - 84 / innerHeight)
          : 1
      camera.fov = T.MathUtils.radToDeg(
        2 *
          Math.atan(
            Math.tan(T.MathUtils.degToRad(wide * 0.5)) *
              Math.max(
                1,
                headroom,
                (index === 0 && camera.aspect < 0.8 ? 1.55 : 1.43) /
                  camera.aspect,
              ),
          ),
      )
    }
    camera.updateProjectionMatrix()
    const extent = atCastle
      ? Math.max(52, 30 / camera.aspect)
      : Math.max(59, 41 / camera.aspect)
    map.top = extent
    map.bottom = -extent
    map.right = extent * camera.aspect
    map.left = -map.right
    map.updateProjectionMatrix()
    dirty = true
  }
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug &&
    /swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  onresize = resize
  resize()
  select(
    Number.parseInt(params.get('view') || '1', 10) - 1 || 0,
    atCastle && params.get('walk') === 'garden' ? 'garden' : 'view',
  )
  el('#garden').onclick = () => select(index, 'garden')
  el('#location').onclick = () => {
    atCastle = !atCastle
    select(0)
    setLocation()
  }
  el('#plan').onclick = () => select(index, plan ? 'view' : 'plan')
  el('#walk').onclick = () =>
    walking
      ? select(index)
      : select(!atCastle && (plan || index === 0) ? 1 : index, 'walk')
  el('#switcher button').onclick = () => select(index - 1)
  el('#switcher button:last-child').onclick = () => select(index + 1)
  const memory=document.querySelector<HTMLDialogElement>('#memory')!
  memory.onclose=focusWalk
  function interact(){
    if(!house || memory.open) return
    const p=visitor.contact(camera.position)
    if(house.near(p)) return house.trigger(p)
    const option=house.action(p)
    if(!option)return
    if(option.circuit!==undefined){
      const k=option.circuit
      circuits.value.setComponent(k,1-circuits.value.getComponent(k))
      dirty=true
    }else{
      keys.clear()
      held.clear()
      const letters=option.item==='letters'
      el('#memory-title').textContent=letters?'Letters · Memory Room':(option.item==='west'?'West':'East')+' frames · Memory Gallery'
      el('#memory-description').textContent=letters?'These sealed envelopes are reserved for your letters.':'These frames are reserved for your personal photographs.'
      el('#memory-art').textContent=letters?'✉':'❖'
      memory.showModal()
    }
  }
  action.onclick = () => {
    focusWalk()
    if (walking && !guided && !dialog.open)
      interact()
  }
  document.addEventListener('focusin', () => {
    if (document.activeElement !== canvas) keys.clear()
  })
  window.onkeydown = (e) => {
    if (dialog.open || memory.open) return
    if (
      e.target instanceof HTMLElement &&
      e.target.closest('button, input, textarea, select, [contenteditable=true]')
    )
      return
    if (e.code === 'KeyE' && walking && !guided) {
      if (!e.repeat) interact()
      return
    }
    if (guided && /^(Key[WASD]|Arrow)/.test(e.code)) showGuide(false)
    if (walking && e.code.startsWith('Arrow')) e.preventDefault()
    if (walking && !e.repeat && !keys.has(e.code)) {
      if (
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown'].includes(
          e.code,
        )
      )
        step(e.code, 0.16)
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        camera.rotation.y += e.code === 'ArrowLeft' ? 0.075 : -0.075
        dirty = true
      }
    }
    keys.add(e.code)
    if (e.code === 'Escape') select(index)
    if (e.code === 'KeyR') select(atCastle ? 3 : 1, walking ? 'walk' : 'view')
    if (!walking && !plan && ['ArrowRight', 'ArrowLeft'].includes(e.code))
      select(index + (e.code === 'ArrowRight' ? 1 : -1))
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onblur = () => {
    lookPointer = undefined
    keys.clear()
    held.clear()
    if (guided) pause(true)
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    '#steps button',
  )) {
    button.onpointerdown = (e) => {
      if (e.button !== 0) return
      button.setPointerCapture(e.pointerId)
      held.set(e.pointerId, button.dataset.key!)
      step(button.dataset.key!, 0.35)
    }
    button.onlostpointercapture =
      button.onpointercancel =
      button.onpointerup =
        (e) => {
          held.delete(e.pointerId)
        }
    button.onclick = (e) => {
      focusWalk()
      if (!e.detail) step(button.dataset.key!, 0.55)
    }
  }
  function step(code: string, distance: number) {
    const down = (k: string) =>
      Number(
        code
          ? k === code
          : keys.has(k) || Array.from(held.values()).includes(k),
      )
    const v = new T.Vector3(
      down('KeyD') - down('KeyA'),
      0,
      down('KeyS') + down('ArrowDown') - down('KeyW') - down('ArrowUp'),
    )
    v.normalize()
      .applyAxisAngle(T.Object3D.DEFAULT_UP, camera.rotation.y)
      .multiplyScalar(distance)
    visitor.advance(camera.position, house, v.x, v.z)
    dirty = true
  }
  let lookPointer: number | undefined
  let lastX = 0,
    lastY = 0
  canvas.onpointerdown = (e) => {
    // A second finger can look while the primary finger holds the walk pad.
    if (lookPointer !== undefined || e.button !== 0) return
    lookPointer = e.pointerId
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onlostpointercapture =
    canvas.onpointercancel =
    canvas.onpointerup =
      (e) => {
        if (e.pointerId === lookPointer) lookPointer = undefined
      }
  canvas.onpointermove = (e) => {
    if (
      plan ||
      e.pointerId !== lookPointer ||
      !canvas.hasPointerCapture(e.pointerId)
    )
      return
    const dx = e.clientX - lastX,
      dy = e.clientY - lastY
    if (guided && Math.hypot(dx, dy) < 4) return
    lastX = e.clientX
    lastY = e.clientY
    if (guided) showGuide(false)
    camera.rotation.y -= dx * 0.004
    camera.rotation.x = T.MathUtils.clamp(
      camera.rotation.x - dy * 0.004,
      -1.45,
      1.45,
    )
    dirty = true
  }
  const fixed = software || params.has('still')
  let ready = false
  for (const selector of ['#location', '#journey', '#walk'])
    el(selector).setAttribute('disabled', '')
  async function finishLoading() {
    await loadCastle()
    if (params.has('interior')) house = (await import('./interior/walk')).house
    ready = true
    for (const selector of ['#location', '#journey', '#walk'])
      el(selector).removeAttribute('disabled')
    el('#loading').hidden = true
    if (params.has('tour')) startJourney()
    dirty = true
    canvas.dataset.ready = 'true'
  }
  if (atCastle || params.has('tour') || params.has('still'))
    await finishLoading()
  else el('#loading').hidden = false
  const sample=params.has('profile')
    ? (await import('./core/profile')).recordWalk(renderer,dialog,!!fixed)
    : undefined
  const heading = el('h1')
  let last = performance.now()
  function frame(now: number) {
    const dt = Math.min(software ? 0.3 : 0.1, (now - last) / 1000)
    last = now
    const still = fixed || reduce.checked
    if (guided && !paused && !document.hidden) {
      travelled = Math.min(routeLength, travelled + dt * 4.25)
      tourFrame()
    }
    if (!guided && walking && (keys.size || held.size)) {
      camera.rotation.y +=
        (Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'))) *
        dt *
        1.55
      step(
        '',
        dt * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 4.8 : 2.83),
      )
    }
    if (
      walking &&
      !guided &&
      visitor.settle(camera.position, dt, reduce.checked)
    )
      dirty = true
    if (house?.tick(dt)) {
      if(shadows.update(now,house.doors.some(d=>d.t!==d.target)))
        renderer.shadowMap.needsUpdate = true
      dirty = true
    }
    if (house) {
      if (walking && !guided) {
        const name = visitor.onResidenceRoute && names[house.room]
        const title = name || (garden ? 'Garden walk' : 'Explore on foot')
        if (heading.textContent !== title) heading.textContent = title
      }
      const d =
        walking && !guided && house.near(visitor.contact(camera.position))
      const option=!d && walking && !guided && !memory.open && house?.action(visitor.contact(camera.position))
      const hidden = !d && !option
      if(action.hidden!==hidden) action.hidden=hidden
      if(option){
        const label=option.circuit===undefined?option.label:
          option.label+' lights '+(circuits.value.getComponent(option.circuit)?'off':'on')
        const text=label+(touch?'':' · E')
        if(action.textContent!==text) action.textContent=text
      }
      if (d) {
        const label =
          (d.target ? 'Close ' : 'Open ') +
          (d.id === 'Dome' ? 'hatch' : 'door') +
          (touch ? '' : ' · E')
        if(action.textContent!==label) action.textContent=label
      }
      if (canvas.dataset.room!==house.room) canvas.dataset.room = house.room
      if (canvas.dataset.floor!==house.floor) canvas.dataset.floor = house.floor
    }
    const render = dirty || (!plan && !still)
    if (render) {
      update(
        still ? 0 : now * 0.00076,
        plan,
        plan ? map : camera,
        renderer,
        quality.value,
        snow.checked,
      )
      renderer.info.reset()
      renderer.render(scene, plan ? map : camera)
      canvas.dataset.position = camera.position.toArray().join(',')
      canvas.dataset.stats = JSON.stringify(renderer.info.render)
      dirty = false
    }
    sample?.(now, render, still || plan || dialog.open || memory.open,
      [quality.value, snow.checked?'snow':'clear', hour.value, house?.room || 'outside',
       house?.doors.some(d=>d.t!==d.target)?'moving':'settled'].join(' '))
    requestAnimationFrame(frame)
  }
  frame(last)
  status.hidden = true
  if (!ready) {
    try {
      await finishLoading()
    } catch (e) {
      console.error(e)
      const retry = document.createElement('button')
      retry.textContent = 'Castle unavailable · Retry'
      retry.onclick = () => location.reload()
      el('#loading').replaceChildren(retry)
    }
  }
}
init().catch((e) => {
  console.error(e)
  status.textContent =
    'The village could not load. Check WebGL 2 and the local assets.'
  const retry = document.createElement('button')
  retry.textContent = 'Retry'
  retry.onclick = () => location.reload()
  status.append(retry)
})
