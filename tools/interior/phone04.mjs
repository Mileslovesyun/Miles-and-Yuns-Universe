import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const dir = 'evidence/interior/04/'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
  })
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  p.setDefaultTimeout(180000)
  await p.goto('http://localhost:4317/?interior&castle&still&walk=garden')
  await p.waitForSelector('canvas[data-ready=true]')
  const pose = () => p.locator('canvas').getAttribute('data-position')
  const start = await pose()
  await p.tap('#options')
  await p.selectOption('#preset','23')
  await p.waitForTimeout(500)
  await p.screenshot({path:dir+'phone-settings.png'})
  for (const minute of [1079,1080,1081,1410]) {
    await p.locator('#hour').fill(String(minute))
    await p.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    console.log(await p.textContent('#clock'), await pose())
    assert.equal(await pose(), start)
  }
  await p.keyboard.press('Escape')
  await p.screenshot({path:dir+'phone-night.png'})
  assert.deepEqual(errors, [])
  await p.goto('about:blank')
  await p.setContent(readFileSync(dir+'Moonpine-light.html','utf8'))
  for (const h of [12,17,18,23]) {
    await p.tap('label[for=t'+h+']')
    assert.equal(await p.locator('article:visible').getAttribute('class'),'t'+h)
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
      [...document.images].every(i=>i.complete && i.naturalWidth>0)))
  }
  console.log('All four offline views passed at 390 × 844')
} finally {
  await browser.close()
}
