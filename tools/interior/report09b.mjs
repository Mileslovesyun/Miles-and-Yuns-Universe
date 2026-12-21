// Create a small phone sheet with lossless crops at identical camera positions.
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const out = 'evidence/interior/09b/'
const old = 'evidence/interior/08b/'
const read = (path) => JSON.parse(readFileSync(path))
const texture = (folder) =>
  Math.round(read(folder + 'walk/profile.json').frames[0].texBytes / 2 ** 20)
const before = texture(old),
  after = texture(out)
const src = (path, ...options) =>
  'data:image/png;base64,' +
  execFileSync('convert', [path, ...options, 'png:-']).toString('base64')
const pair = (label, key, crop) => {
  const imgs = [old, out + 'rooms/'].map((d) =>
    src(d + key + '.png', '-crop', crop, '+repage'),
  )
  return `<section><h2>${label}</h2><div>${imgs.map((img, i) => `<figure><img src="${img}" alt="${label}"><figcaption>${i ? '09B · After' : '08B · Before'}</figcaption></figure>`).join('')}</div></section>`
}
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><style>
body{background:#101c30;color:#fff0d9;padding:24px;margin:0;font:16px/1.45 system-ui}
h1,h2{font:normal 35px Georgia;margin:10px 0 14px}h2{font-size:22px}
small,figcaption{color:#ebc685;letter-spacing:.09em;font-size:13px}
div{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0}figcaption{margin:6px 0}
img{width:100%;display:block}figure img{image-rendering:pixelated}
p{color:#d1dfed;margin:12px 0}section{border-top:1px solid #485065;padding:5px 0 15px}
</style><body><small>MOONPINE CASTLE &nbsp; / &nbsp; STAGE 09B</small><h1>The upper rooms</h1>
<img src="${src(out + 'rooms/bedroom.png', '-resize', '780x')}" alt="Royal bedroom">
<p>Estimated room texture storage fell from ${before} to ${after} MiB. The furnishings and texture resolution stayed the same.</p>
<p>These enlarged details show where exterior edges appeared through the plaster.</p>
${pair('Memory Room · left wall', 'letters', '75x82+82+245')}
${pair('Christmas room · above the tree', 'christmas', '75x82+532+30')}
${pair('Attic archive · rear wall', 'archive', '75x82+378+103')}
<small>CHROMIUM &nbsp; / &nbsp; SOFTWARE RENDERING</small></body></html>`
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' })
try {
  const page = await browser.newPage({
    viewport: { width: 444, height: 800 },
    deviceScaleFactor: 2,
  })
  await page.setContent(html)
  assert(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth === innerWidth &&
        document.images.length === 7 &&
        [...document.images].every((i) => i.naturalWidth > 0),
    ),
  )
  await page.screenshot({ path: out + 'Moonpine-09b.png', fullPage: true })
} finally {
  await browser.close()
}
