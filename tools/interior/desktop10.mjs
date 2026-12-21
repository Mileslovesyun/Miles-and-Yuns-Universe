import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const out = process.env.MOONPINE_EVIDENCE || 'evidence/interior/10'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.goto(
    (process.env.MOONPINE_URL || 'http://localhost:4320') +
      '/?interior&castle&still',
  )
  await p.waitForSelector('canvas[data-ready=true]')
  await p.screenshot({ path: out + '/desktop.png' })
  await p.keyboard.press('ArrowRight')
  assert.match(await p.innerText('h1'), /Village sightline/)
  await p.click('#options')
  await p.focus('#hour')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Escape')
  await p.waitForSelector('dialog', { state: 'hidden' })
  assert.match(await p.textContent('#tag'), /18:01$/)
  await p.click('#garden')
  await p.keyboard.press('Escape')
  assert.match(await p.textContent('#tag'), /18:01$/)
  await p.click('#location')
  assert.equal(await p.innerText('h1'), 'Central Square')
  await p.screenshot({ path: out + '/square.png' })
  assert.deepEqual(errors, [])
  console.log(
    'PASS desktop view switching, custom 18:01 time, dialog dismissal, exit walk and return to square',
  )
} finally {
  await browser.close()
}
