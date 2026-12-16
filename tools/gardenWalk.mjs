import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 850, height: 520 },
    hasTouch: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.setDefaultTimeout(120000)
  await page.goto(
    (process.env.URL || 'http://127.0.0.1:3000') + '/?castle=1&walk=garden',
  )
  await page.waitForSelector('#steps')
  const snap = (name) =>
    page.screenshot({ path: 'evidence/E/gardens/' + name + '.png' })
  const check = async (x, z) => {
    await page.waitForFunction(
      ([x, z]) => {
        const pos = document
          .querySelector('canvas')
          .dataset.position.split(',')
          .map(Number)
        return (
          Math.abs(pos[0] - x) < 0.02 &&
          Math.abs(pos[1] - 26.65) < 0.01 &&
          Math.abs(pos[2] - z) < 0.02
        )
      },
      [x, z],
    )
    console.log(
      'Reached',
      await page.locator('canvas').getAttribute('data-position'),
    )
  }
  await check(30, -232.4)
  await snap('start')
  for (const [key, n, x, z] of [
    ['W', 51, 58.05, -232.4],
    ['A', 54, 58.05, -262.1],
    ['S', 69, 20.1, -262.1],
    ['D', 54, 20.1, -232.4],
    ['W', 18, 30, -232.4],
  ]) {
    await page.evaluate(
      ([key, n]) => {
        const pad = document.querySelector('[data-key="Key' + key + '"]')
        for (let i = 0; i < n; i++) pad.click()
      },
      [key, n],
    )
    await check(x, z)
  }
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 390, height: 780 })
  await page.tap('#garden')
  await page.tap('[data-key=KeyW]')
  await page.waitForFunction(
    () => parseFloat(document.querySelector('canvas').dataset.position) > 30.2,
  )
  await snap('touch')
  await page.tap('#walk')
  await page.tap('#walk')
  await page.keyboard.down('w')
  await page.waitForFunction(
    () =>
      Number(document.querySelector('canvas').dataset.position.split(',')[2]) <
      -212.1,
  )
  await page.keyboard.up('w')
  assert.deepEqual(errors, [])
  console.log(
    'Loop, exit, touch re-entry, tap step and keyboard approach passed',
  )
} finally {
  await browser.close()
}
