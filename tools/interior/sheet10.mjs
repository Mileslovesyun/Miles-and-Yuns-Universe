import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const root = 'evidence/interior/10/'
const photo = (key, label) =>
  `<figure><figcaption>${label}</figcaption><img alt="${label}" src="data:image/png;base64,${readFileSync(root + key + '.png').toString('base64')}"></figure>`
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moonpine Castle · Stage 10</title><style>
*{box-sizing:border-box}body{margin:auto;padding:24px 4%;max-width:960px;background:#0e1b30;color:#fff4db;text-align:center;font:16px/1.5 system-ui}
small{font-size:12px;letter-spacing:.18em;color:#eec482}
h1,figcaption{font:normal 36px Georgia;margin:10px 0}
figcaption{font-size:21px}p{color:#d2deef;margin:8px auto 16px}
section{display:grid;grid-template-columns:1fr 1fr;gap:16px}
figure{margin:0 0 14px}img{display:block;width:100%;border-radius:6px}
@media(max-width:580px){section{grid-template-columns:1fr}}
</style><body><small>STAGE 10 &nbsp; ✧ &nbsp; PRESENTATION</small><h1>Moonpine Castle</h1>
${photo('desktop','The castle at dusk')}
<p>Four winter skies from the same viewpoint</p>
<section>${photo('day', 'Noon')}${photo('sunset', 'Sunset')}${photo('evening', 'Winter evening')}${photo('night', 'Night')}</section>
<hr style="border:0;border-top:1px solid #415675">
<p>The walking caption changes as you cross the threshold.</p>
<section>${photo('phone-entrance', 'Castle Terrace')}${photo('phone-hall', 'Entrance Hall')}</section>
${photo('landscape-entrance', 'Landscape controls')}
${photo('square','Return to Central Square')}
<small>CHROMIUM · DESKTOP AND TOUCH EMULATION</small></body></html>`
const b = await chromium.launch({ executablePath: '/usr/bin/chromium' })
try {
  const page = await b.newPage()
  await page.setContent(html)
  for (const width of [320, 390, 870]) {
    await page.setViewportSize({ width, height: 844 })
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth === innerWidth &&
          [...document.images].every((i) => i.naturalWidth > 0),
      ),
    )
  }
  await page.screenshot({
    fullPage: true,
    path: root + 'Moonpine-10.jpg',
    quality: 92,
  })
  writeFileSync(root + 'Moonpine-10.html', html)
} finally {
  await b.close()
}
