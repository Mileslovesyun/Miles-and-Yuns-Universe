import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const out = process.env.MOONPINE_EVIDENCE || 'evidence/interior/10'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const errors = []
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  page.setDefaultTimeout(120000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const capture = async (name) => {
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    )
    await page.screenshot({ path: out + '/' + name + '.png' })
  }
  const click = (s) => page.locator(s).tap()
  const tag = () => page.locator('#tag').textContent()
  await page.goto(
    (process.env.MOONPINE_URL || 'http://localhost:4320') +
      '/?interior&castle&still',
  )
  await page.waitForSelector('canvas[data-ready=true]')
  assert.match(await tag(), /EVENING$/)
  assert.match(await page.locator('#hint').textContent(), /Tap/)
  await capture('evening')
  await click('#options')
  await page.selectOption('#quality', 'low')
  await page.selectOption('#preset', '12')
  await click('dialog[open] form button:last-child')
  assert.match(await tag(), /DAY$/)
  await capture('day')
  await click('#options')
  await page.selectOption('#preset', '17')
  await click('dialog[open] form button:last-child')
  assert.match(await tag(), /SUNSET$/)
  await capture('sunset')
  await click('#plan')
  assert.match(await tag(), /SITE PLAN/)
  await click('#plan')
  assert.match(await tag(), /SUNSET$/)
  await click('#options')
  await page.selectOption('#preset', '23')
  await click('dialog[open] form button:last-child')
  assert.match(await tag(), /NIGHT$/)
  await capture('night')
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [667, 375],
    [844, 390],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await capture('castle-' + width)
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll('header button,footer button')]
        .filter((el) => {
          const r = el.getBoundingClientRect()
          return (
            r.width &&
            (r.left < 0 ||
              r.top < 0 ||
              r.right > innerWidth + 0.5 ||
              r.bottom > innerHeight + 0.5)
          )
        })
        .map((el) => el.id || el.innerText),
    )
    console.log(width, height, 'out of bounds', bad)
    assert.deepEqual(bad, [])
  }
  assert.deepEqual(errors, [])
  console.log('PASS time presets, site plan return, five viewport checks')
} finally {
  await b.close()
}
