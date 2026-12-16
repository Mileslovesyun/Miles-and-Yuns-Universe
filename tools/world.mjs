import { chromium, firefox } from 'playwright'
import assert from 'node:assert/strict'
const ff = process.env.BROWSER === 'firefox'
const browser = ff
  ? await firefox.launch({
      headless: false,
      firefoxUserPrefs: { 'webgl.force-enabled': true },
    })
  : await chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: ['--enable-unsafe-swiftshader'],
    })
const name = ff ? 'firefox' : 'chromium'
console.log(name, browser.version())
const base = process.env.URL || 'http://127.0.0.1:3000'
try {
  const page = await browser.newPage({
    viewport: { width: 900, height: 570 },
    reducedMotion: 'reduce',
    hasTouch: !ff,
  })
  const errors = []
  page.setDefaultTimeout(120000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 210))
    }
  })
  const snap = async (label) => {
    await page.waitForTimeout(200)
    await page.screenshot({ path: 'evidence/F/' + name + '-' + label + '.png' })
    console.log(
      label,
      await page.locator('canvas').getAttribute('data-position'),
      await page.locator('canvas').getAttribute('data-stats'),
    )
  }
  const frame = () =>
    page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => resolve(true))),
    )
  const position = () => page.locator('canvas').getAttribute('data-position')
  const go = async (value) => {
    await page.locator('#progress').evaluate((p, v) => {
      p.value = v
      p.dispatchEvent(new Event('input'))
    }, String(value))
    await frame()
  }
  const handoff = async (value, method) => {
    await go(value)
    const here = await position()
    await page.focus('#progress')
    if (method === 'button') await page.click('#free')
    if (method === 'drag') {
      await page.mouse.move(400, 250)
      await page.mouse.down()
      await page.mouse.move(440, 250)
      await page.mouse.up()
    }
    if (method !== 'keyboard') {
      await frame()
      assert.equal(await position(), here)
    }
    await page.keyboard.press('w')
    await page.waitForSelector('#steps')
    await frame()
    assert.notEqual(await position(), here)
    console.log('Free walk', method, value, here, 'PASS')
    await page.keyboard.press('Escape')
    await page.click('#journey')
  }
  if (process.env.TOUCH_ONLY) {
    await page.goto(base + '/?tour=1')
    await page.waitForSelector('canvas[data-ready=true]')
    await page.waitForSelector('#travel')
    await page.click('#walk')
  } else {
    let release
    const hold = new Promise((r) => (release = r))
    await page.route('**/moonpine-D.glb', async (r) => {
      await hold
      await r.continue()
    })
    await page.goto(base, { waitUntil: 'domcontentloaded' })
    await page.locator('#status').waitFor({ state: 'hidden' })
    assert.ok(await page.isDisabled('#journey'))
    console.log('Square rendered while castle GLB held')
    release()
    await page.waitForSelector('canvas[data-ready=true]')
    await snap('square')
    await page.click('#journey')
    assert.equal(await page.innerText('#pause'), 'Resume')
    await page.click('#pause')
    await page.waitForFunction(
      () => document.querySelector('#progress').valueAsNumber > 0,
    )
    await page.click('#pause')
    await go(307)
    await page.focus('#progress')
    await page.keyboard.press('ArrowRight')
    await frame()
    assert.equal(await page.inputValue('#progress'), '308')
    const paused = await position()
    await page.waitForTimeout(400)
    assert.equal(await position(), paused)
    await snap('forest')
    await handoff(308, 'button')
    await handoff(857, 'keyboard')
    await handoff(963, 'drag')
    await go(308)
    await page.click('#options')
    await page.selectOption('#quality', 'low')
    await page.uncheck('#snow')
    await page.click('dialog button')
    await go(454)
    await snap('light')
    await page.click('#options')
    await page.selectOption('#quality', 'high')
    await page.check('#snow')
    await page.click('dialog button')
    await go(860)
    await snap('high')
    await go(998)
    await page.click('#pause')
    await page.waitForFunction(() =>
      document.querySelector('canvas').dataset.position.startsWith('30,26.65'),
    )
    await page.click('#walk')
    await page.waitForSelector('#journey:text("Walk to village")')
    await page.waitForFunction(
      () =>
        document.querySelector('canvas').dataset.position ===
        '72.2,28.6,-167.42',
    )
    await frame()
    await page.waitForTimeout(2000)
    await snap('castle')
    await page.click('#journey')
    await handoff(440, 'button')
    await go(560)
    await snap('return')
    await go(1000)
    await page.waitForFunction(
      () => document.querySelector('canvas').dataset.position === '0,1.65,18',
    )
    await page.click('#walk')
    await page.click('#journey')
    await go(390)
    await page.click('#free')
    await page.waitForSelector('#steps')
    await page.keyboard.press('Escape')
    assert.equal(await page.innerText('h1'), 'Central Square')
    assert.deepEqual(errors, [])
    console.log(
      'Round trip, slider, motion, settings, handoff and console PASS',
    )
  }
  if (!ff) {
    await page.setViewportSize({ width: 390, height: 780 })
    await page.click('#location')
    await snap('mobile')
    await page.click('#journey')
    const bounds = await page.locator('#progress').boundingBox()
    await page.touchscreen.tap(
      bounds.x + bounds.width * 0.56,
      bounds.y + bounds.height / 2,
    )
    await frame()
    assert.ok(Math.abs(Number(await page.inputValue('#progress')) - 560) < 35)
    await snap('mobile-tour')
    await page.click('#free')
    const prior = await position()
    await page.tap('#steps button:first-child')
    await frame()
    assert.notEqual(await position(), prior)
    assert.deepEqual(errors, [])
    console.log('Touch slider and walking pad PASS')
    await page.route('**/moonpine-D.glb', (r) => r.abort())
    await page.goto(base)
    await page.waitForSelector('#loading button')
    assert.ok(
      errors.length > 0 &&
        errors.every((m) =>
          /net::ERR_FAILED|TypeError: Failed to fetch/.test(m),
        ),
      JSON.stringify(errors),
    )
    errors.length = 0
    await page.unroute('**/moonpine-D.glb')
    await page.click('#loading button')
    await page.waitForSelector('canvas[data-ready=true]')
    assert.deepEqual(errors, [])
    console.log('Intentional castle load failure and recovery PASS')
  }
} finally {
  await browser.close()
}
