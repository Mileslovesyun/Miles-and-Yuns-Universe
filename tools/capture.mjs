import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(90000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto((process.env.URL || 'http://localhost:5173') + '/?still')
  await page.waitForSelector('#status', { state: 'hidden', timeout: 60000 })
  const capture = async (name) => {
    await page.waitForTimeout(250)
    await page.screenshot({
      path:
        (process.env.CAPTURE_DIR || 'evidence/refined') + '/' + name + '.png',
    })
    console.log(name, await page.locator('canvas').getAttribute('data-stats'))
  }
  for (const name of [
    'square',
    'arrival',
    'tree',
    'market',
    'sightline',
    'gateway',
    'bakery',
    'clock',
    'cocoa',
    'snowman',
  ]) {
    await capture(name)
    await page.keyboard.press('ArrowRight')
  }
  await page.click('#plan')
  await capture('plan')
  // Keep the full-resolution gallery and run the input checks at a smaller viewport on software WebGL.
  await page.setViewportSize({ width: 720, height: 450 })
  await page.click('#walk')
  await page.keyboard.down('w')
  await page.waitForFunction(
    () =>
      Number(document.querySelector('canvas').dataset.position.split(',')[2]) <
      33,
  )
  await page.keyboard.up('w')
  await page.keyboard.press('r')
  await page.waitForFunction(
    () => document.querySelector('canvas').dataset.position === '0,1.65,34',
  )
  await page.keyboard.press('Escape')
  await page.waitForSelector('#switcher', { state: 'visible' })
  assert.deepEqual(errors, [])
  await page.route('**/village/central.glb', (route) => route.abort())
  await page.reload()
  await page.getByText('Retry').waitFor()
  await page.unroute('**/village/central.glb')
  await page.getByText('Retry').click()
  await page.waitForSelector('#status', { state: 'hidden' })
  console.log('Asset retry passed')

  console.log('Walking and reset passed')
} finally {
  await browser.close()
}
