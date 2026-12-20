import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = (process.env.MOONPINE_EVIDENCE || 'evidence/interior/03') + '/'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 880, height: 600 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await p.route('**/assets/index-*.js', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(
      /(\w+)\.rotation.order=`YXZ`/,
      'window.testCamera=$1,$&',
    )
    await route.fulfill({ response, body })
  })
  await p.goto(
    (process.env.MOONPINE_URL || 'http://localhost:4317') +
      '/?interior&castle&still&walk=garden',
  )
  await p.waitForSelector('canvas[data-ready=true]', { timeout: 180000 })
  console.log('ready', await p.locator('canvas').getAttribute('data-position'))
  await p.evaluate(() => {
    window.testCamera.lookAt(30, 26.65, -239)
  })
  const key = async (code, n = 1) =>
    p.evaluate(
      ([code, n]) => {
        for (let i = 0; i < n; i++)
          for (const e of ['keydown', 'keyup'])
            window.dispatchEvent(new KeyboardEvent(e, { code }))
      },
      [code, n],
    )
  const snap = async (id) => {
    await p.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(0))),
        ),
    )
    const info = await p.locator('canvas').evaluate((el) => ({ ...el.dataset }))
    console.log(
      id,
      info.position,
      info.room,
      info.floor,
      await p.locator('#door').isVisible(),
    )
    await p.screenshot({ path: out + id + '.png' })
    return info
  }
  const toggle = async (label) => {
    await key('KeyE')
    await p.waitForFunction(
      (label) => {
        const button = document.querySelector('#door')
        return !button.hidden && button.textContent.startsWith(label)
      },
      label,
      { timeout: 90000 },
    )
  }
  await key('KeyW', 42)
  const threshold = await snap('threshold')
  {
    const pose = () =>
      p.evaluate(() => [
        ...window.testCamera.position.toArray(),
        window.testCamera.rotation.y,
        document.querySelector('#door').textContent,
      ])
    const before = await pose()
    await p.locator('#options').focus()
    for (const code of ['e', 'w', 'ArrowRight', 'r'])
      await p.keyboard.press(code)
    await p.evaluate(() => new Promise(requestAnimationFrame))
    assert.deepEqual(await pose(), before)
    await p.locator('#door').click()
    await p.waitForFunction(
      () => document.querySelector('#door').textContent.startsWith('Close'),
      undefined,
      { timeout: 90000 },
    )
    assert.equal(
      await p.evaluate(() => document.activeElement.tagName),
      'CANVAS',
    )
    console.log(
      'Focused shortcuts suppressed and door click restored camera focus',
    )
  }
  await snap('opened')
  await key('KeyW', 19)
  assert.equal((await snap('entry')).room, '01')
  await toggle('Open')
  assert.equal((await snap('closedInside')).room, '01')
  await toggle('Close')
  await key('ArrowRight', 11)
  await snap('living')
  await key('ArrowLeft', 11)
  await key('KeyW', 27)
  await key('ArrowRight', 19)
  await snap('stair')
  await key('ArrowLeft', 19)
  await key('KeyS', 46)
  await toggle('Open')
  const end = await snap('outsideAgain')
  assert.equal(end.room, 'Terrace')
  assert(
    Math.hypot(
      ...end.position
        .split(',')
        .map((v, i) => Number(v) - Number(threshold.position.split(',')[i])),
    ) < 1e-4,
  )
  assert.deepEqual(errors, [])
  console.log('Continuous entry and return passed')
} finally {
  await b.close()
}
