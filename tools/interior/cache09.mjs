// Repeat a real navigation without the bundle intercept (which disables the
// HTTP cache). Report resource reuse separately from frame submission.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 440, height: 288 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const results = []
  for (const visit of ['new context', 'second visit']) {
    await page.goto(
      (process.env.MOONPINE_URL || 'http://localhost:4320') +
        '/?interior&castle&still&walk=garden',
    )
    await page.waitForSelector('canvas[data-ready=true][data-position]', {
      timeout: 180000,
    })
    const data = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      const maps = performance
        .getEntriesByType('resource')
        .filter((e) => e.name.includes('/assets/interior/') || e.name.includes('/assets/residence/'))
      return {
        readyReadbackMs: performance.now(),
        mapCount: maps.length,
        zeroTransferMaps: maps.filter((e) => !e.transferSize).length,
        mapTransferBytes: maps.reduce((n, e) => n + e.transferSize, 0),
      }
    })
    assert.equal(data.mapCount, process.env.BASE09 ? 30 : 31)
    results.push({ visit, ...data })
  }
  assert.deepEqual(errors, [])
  writeFileSync(process.argv[2], JSON.stringify(results, null, 2))
  console.log(results)
} finally {
  await browser.close()
}
