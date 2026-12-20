import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  })
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/assets/index-*.js', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(
      /(\w+)\.rotation.order=`YXZ`/,
      'window.testCamera=$1,$&',
    )
    await route.fulfill({ response, body })
  })
  await p.goto('http://localhost:4317/?interior&castle&still&walk=garden')
  await p.waitForSelector('canvas[data-ready=true]')
  const session = await p.context().newCDPSession(p)
  const send = (type, ...touchPoints) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const pose = () =>
    p.evaluate(() => [
      ...window.testCamera.position.toArray(),
      window.testCamera.rotation.y,
    ])
  const button = async (k) => {
    const box = await p.locator('[data-key=' + k + ']').boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }
  }
  const first = await pose()
  const held = await button('KeyW')
  const look = { x: 290, y: 350, id: 2 }
  await send('touchStart', held)
  await send('touchStart', held, look)
  await send('touchMove', held, { ...look, x: 180 })
  await send('touchEnd')
  const second = await pose()
  console.log('Concurrent forward pad and second-finger look', first, second)
  assert(second[0] - first[0] >= 0.34 && second[3] - first[3] > 0.35)
  // Return to the normal garden start via the existing controls before the door test.
  await p.keyboard.press('Escape')
  await p.locator('#garden').tap()
  for (let i = 0; i < 2; i++) {
    await send('touchStart', { x: 300, y: 350, id: 1 })
    await send('touchMove', { x: 104, y: 350, id: 1 })
    await send('touchEnd')
  }
  console.log('Facing entrance after dragging', await pose())
  assert(Math.abs((await pose())[3]) < 0.03)
  const pad = await button('KeyW')
  await send('touchStart', pad)
  await p.waitForFunction(() => window.testCamera.position.z < -237.32)
  await send('touchEnd')
  const toggle = async (label) => {
    await p.locator('#door').tap()
    await p.waitForFunction((label) => {
      const el = document.querySelector('#door')
      return !el.hidden && el.textContent.startsWith(label)
    }, label)
  }
  console.log('Porch', await pose())
  await toggle('Close')
  await p.screenshot({ path: 'evidence/interior/03/phone-entrance.png' })
  await send('touchStart', pad)
  await p.waitForFunction(() => window.testCamera.position.z < -240.58)
  await send('touchEnd')
  const end = await pose()
  console.log('Hall', end)
  assert(end[2] < -240.58)
  assert.equal(await p.locator('canvas').getAttribute('data-room'), '01')
  await p.screenshot({ path: 'evidence/interior/03/phone-hall.png' })
  assert.deepEqual(errors, [])
  console.log('Phone emulation passed')
} finally {
  await b.close()
}
