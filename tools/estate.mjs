import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const names = [
  'pond',
  'village',
  'overlook',
  'bridge',
  'terrace',
  'stair',
  'glass',
  'east',
  'north',
  'west',
  'south',
  'aerial',
  'arches',
  'facade',
]
const selected = process.argv.slice(2)
try {
  const page = await browser.newPage({ viewport: { width: 1120, height: 700 } })
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.error(m.text().slice(0, 400))
      errors.push(m.text())
    }
  })
  await page.goto(
    (process.env.URL || 'http://127.0.0.1:3000') +
      '/?castle&still' +
      (process.env.STAGE ? '&stage=' + process.env.STAGE : ''),
  )
  await page.waitForSelector('#status', { state: 'hidden', timeout: 180000 })
  const snap = async (name) => {
    await page.waitForTimeout(200)
    await page.screenshot({
      path:
        'evidence/E/' +
        (process.env.CAPTURE_PREFIX || process.env.STAGE || '') +
        name +
        '.png',
    })
    console.log(name, await page.locator('canvas').getAttribute('data-stats'))
  }
  for (const [i, name] of names.entries()) {
    if (selected.length && !selected.includes(name)) continue
    if (i > 0)
      await page.evaluate((i) => {
        const current =
          Number(document.getElementById('count').innerText.split('/')[0]) - 1
        for (let j = current; j < i; j++)
          document.querySelector('#switcher button:last-child').click()
      }, i)
    await snap(name)
    if (name === 'pond' || name === 'facade') {
      const style = await page.addStyleTag({
        content: 'header,footer{display:none}',
      })
      await snap(name === 'pond' ? 'massing' : 'sample')
      await style.evaluate((el) => el.remove())
    }
  }
  if (!selected.length) {
    // Start at the primary bookmark, then walk unassisted to the porch.
    await page.setViewportSize({ width: 720, height: 450 })
    await page.keyboard.press('ArrowRight')
    await page.click('#walk')
    const zAt = () =>
      Number(document.querySelector('canvas').dataset.position.split(',')[2])
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await page.waitForFunction(
      () =>
        Number(
          document.querySelector('canvas').dataset.position.split(',')[2],
        ) < -231,
      undefined,
      { timeout: 180000 },
    )
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await snap('porch')
    await page.keyboard.down('w')
    await page.waitForFunction(
      () =>
        Number(
          document.querySelector('canvas').dataset.position.split(',')[2],
        ) < -238.1,
      undefined,
      { timeout: 180000 },
    )
    await page.keyboard.up('w')
    const door = await page.locator('canvas').getAttribute('data-position')
    console.log('Door stop', door)
    assert.equal(door.split(',')[1], '26.65')
    assert.ok((await page.evaluate(zAt)) >= -238.26)
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 1120, height: 700 })
    await page.keyboard.press('ArrowLeft')
    await page.click('#plan')
    await snap('plan')
    await page.click('#plan')
    await page.click('#walk')
    await page.keyboard.down('w')
    await page.waitForFunction(
      () =>
        Number(
          document.querySelector('canvas').dataset.position.split(',')[2],
        ) < -179.3,
    )
    await page.keyboard.up('w')
    await page.keyboard.press('r')
    await page.waitForFunction(
      () =>
        document.querySelector('canvas').dataset.position === '30,21.65,-174',
    )
    await page.keyboard.press('Escape')
    await page.click('#location')
    await snap('square')
    await page.click('#location')
    await page.waitForSelector('h1:text("Moonpine Castle")')
    console.log('Map, walk, reset and location switch passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
