import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' })
const page = await browser.newPage({ viewport: { width: 1560, height: 780 } })
for (const name of process.argv.slice(2)) {
  await page.setContent(
    '<body style="margin:0">' +
      (await readFile('art/references/' + name + '.svg', 'utf8')) +
      '</body>',
  )
  await page.screenshot({ path: 'evidence/D/' + name + '.png' })
}
await browser.close()
