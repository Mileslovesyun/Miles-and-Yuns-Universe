// Use the original viewer's walking controls, never its presentation carousel.
const canvas = document.querySelector('canvas')
const walk = document.querySelector('#walk')
const options = document.querySelector('#options')
const action = document.querySelector('#door')
const host = (() => { try { return new URL(document.referrer).origin || '*' } catch { return '*' } })()
const leave = () => parent.postMessage('world:leave', host)
const focus = () => canvas.focus({preventScroll:true})
const keys = new Set()
const wheel = document.createElement('div')
wheel.id = 'wheel'
wheel.hidden = true
wheel.setAttribute('aria-label', 'Walk wheel')
wheel.innerHTML = '<i></i>'
document.body.append(wheel)
const knob = wheel.querySelector('i')
const showWheel = () => {
  wheel.hidden = !(matchMedia('(pointer: coarse)').matches || matchMedia('(any-pointer: coarse)').matches || innerWidth <= 850 || innerHeight <= 500)
}
showWheel()
addEventListener('resize', showWheel)

function setKeys(next) {
  for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) {
    if (next.has(code) && !keys.has(code)) window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }))
    if (!next.has(code) && keys.has(code)) window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }))
  }
  keys.clear()
  next.forEach(code => keys.add(code))
}

function aim(event) {
  const box = wheel.getBoundingClientRect()
  const dx = event.clientX - (box.left + box.width / 2)
  const dy = event.clientY - (box.top + box.height / 2)
  const limit = box.width * 0.32
  const length = Math.hypot(dx, dy) || 1
  const scale = Math.min(1, limit / length)
  knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`
  const next = new Set()
  if (length > 14) {
    if (dy < -10) next.add('KeyW')
    if (dy > 10) next.add('KeyS')
    if (dx < -10) next.add('KeyA')
    if (dx > 10) next.add('KeyD')
  }
  setKeys(next)
}

function rest() {
  knob.style.transform = 'translate(0, 0)'
  setKeys(new Set())
}

wheel.addEventListener('pointerdown', event => {
  if (event.button !== 0) return
  wheel.setPointerCapture(event.pointerId)
  aim(event)
})
wheel.addEventListener('pointermove', event => {
  if (wheel.hasPointerCapture(event.pointerId)) aim(event)
})
wheel.addEventListener('pointerup', rest)
wheel.addEventListener('pointercancel', rest)

const ready = new MutationObserver(() => {
  if (canvas.dataset.ready !== 'true') return
  ready.disconnect()
  if (!document.body.classList.contains('walking')) walk.click()
  showWheel()
  focus()
  parent.postMessage('world:ready', host)
})
ready.observe(canvas, { attributes: true, attributeFilter: ['data-ready'] })
new MutationObserver(() => {
  action.title = action.textContent
  action.setAttribute('aria-label', action.textContent)
}).observe(action, { childList: true })
window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]')) return
  if (event.code === 'Escape') {
    event.stopImmediatePropagation()
    leave()
  } else if (!document.body.classList.contains('walking')) event.stopImmediatePropagation()
}, true)
window.addEventListener('message', event => {
  if (event.source !== parent) return
  if (event.data === 'world:settings' && options.onclick && !document.querySelector('dialog[open]')) options.click()
  if (event.data === 'world:focus') focus()
})
setInterval(() => {
  const pose = canvas.dataset.pose
  if (pose) parent.postMessage({ type: 'world:pose', pose }, host)
}, 50)
