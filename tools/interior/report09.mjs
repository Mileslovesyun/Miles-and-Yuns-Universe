// Build a self-contained review sheet from captured frames, with no remote assets.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const base = 'evidence/interior/09/'
const read = (f) => readFileSync(base + f, 'utf8')
const load = (f) => JSON.parse(read(f))
const png = (f) =>
  'data:image/png;base64,' + readFileSync(base + f + '.png').toString('base64')
const format = (n) => n.toLocaleString('en-US')
const number = (n) => (n / 1e6).toFixed(2)
const pct = (a, b) => (100 * (1 - b / a)).toFixed(1)
const records = ['before', 'after'].map((key) => {
  const { startup, frames } = load(key + '/profile.json')
  const med = (field) =>
    [startup, ...[2, 3].map((i) => load(key + i + '/startup.json'))]
      .map((v) => v[field])
      .sort((a, b) => a - b)[1] / 1000
  return {
    frames,
    bytes: frames[0].buffers,
    ready: med('readyReadbackMs'),
    maps: med('firstTexture'),
    triangles: frames.reduce((a, r) => a + r.triangles, 0),
    calls: frames.reduce((a, r) => a + r.calls, 0),
  }
})
const [a, b] = records
const rows = [
  ['Room geometry', number(a.bytes) + ' MB', number(b.bytes) + ' MB'],
  [
    'Triangles in 9 views',
    number(a.triangles) + ' M',
    number(b.triangles) + ' M',
  ],
  ['Total draw calls', a.calls, b.calls],
  ['First texture request', a.maps.toFixed(2) + ' s', b.maps.toFixed(2) + ' s'],
  [
    'First frame readback',
    a.ready.toFixed(2) + ' s',
    b.ready.toFixed(2) + ' s',
  ],
]
const images = (items) =>
  '<div class="pair">' +
  items
    .map(
      ([key, label]) =>
        '<figure><img src="' +
        png(key) +
        '" alt="' +
        label +
        '"><figcaption>' +
        label +
        '</figcaption></figure>',
    )
    .join('') +
  '</div>'
const cycles = load('after/cycles.json').slice(1)
assert.equal(cycles.length, 10)
assert(read('difference.log').includes('20 unchanged'))
assert(read('tests.log').includes('118 passed'))
assert(read('clearance.log').includes('Total 5072 failed 0'))
assert(read('touch.log').includes('Phone emulation passed'))
const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moonpine Castle · Stage 9</title>
<style>
*{box-sizing:border-box}body{background:#101d31;color:#fbf5e7;margin:0;font:16px/1.5 system-ui,sans-serif}
main{max-width:930px;margin:auto;padding:32px clamp(16px,4vw,42px) 54px}
header,section{border-bottom:1px solid #435068;padding:22px 0}
header{padding-top:0}h1,h2{font:normal 30px/1.16 Georgia,serif;margin:10px 0}
h1{font-size:clamp(38px,6vw,57px)}p{max-width:68ch;margin:9px 0}
small,figcaption,th{color:#e7c792;font-weight:550;font-size:13px}
small{letter-spacing:.15em;text-transform:uppercase}
figure{margin:0}img{display:block;width:100%;height:auto}figcaption{margin:7px 0}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0 8px}
table{width:100%;border-collapse:collapse;font-size:clamp(13px,3vw,16px);margin:16px 0}
th,td{padding:9px 0;text-align:right;font-variant-numeric:tabular-nums;border-bottom:1px solid #354359}
td:first-child,th:first-child{text-align:left;width:49%}
.note{font-size:14px;color:#c5d5e9}strong{color:#ffe4ae}footer{margin-top:24px}
@media(max-width:610px){.pair{grid-template-columns:1fr}main{padding-top:24px}}
</style>
<main><header><small>Royal residence &nbsp; / &nbsp; Stage 09</small>
<h1>Moonpine Castle</h1>
<p>Interior geometry uses <strong>${pct(a.bytes, b.bytes)}% less buffer memory</strong>. Across nine views, the renderer submitted <strong>${pct(a.triangles, b.triangles)}% fewer triangles</strong> in total. All 20 closed exterior and glass views matched the approved images pixel for pixel.</p>
</header>
<section><h2>The private study</h2>
<p>Slate edges and a window backing showed through the plaster as dotted lines. The ceiling and wall now have more clearance. The small gold tip above the desk belongs to the chandelier.</p>
${images([
  ['../08/study', 'Before · Stage 8'],
  ['actions/study', 'After · Stage 9'],
])}
<p class="note">Both images use the same camera at 605 × 396. A few faint specks remain at the lower test resolution.</p>
</section>
<section><h2>What changed on the walk</h2>
<p>The renderer now skips groups of furnishings outside each camera’s view. Door movement and collision checks continue at full speed while intermediate shadows refresh less often.</p>
<table><thead><tr><th>Measurement</th><th>Stage 8</th><th>Stage 9</th></tr></thead>
<tbody>${rows.map((r) => '<tr>' + r.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table>
<p class="note">Chromium software rendering at 286 × 187. Timings are medians of three fresh browser runs per build. The first texture request moved earlier. The first completed frame took slightly longer in these runs. Its timing includes a synchronized pixel readback. Room geometry excludes textures, the exterior and graphics driver allocations.</p>
${images([
  ['after/dome', 'Moon Observatory · open hatch'],
  ['after/garden', 'Conservatory · open garden door'],
])}
</section>
<section><h2>Return to the porch</h2>
<p>Ten simulated round trips visited all 42 stops, with two rendered views per trip. After warm-up, the renderer held at ${cycles[0].geometries} geometries, ${cycles[0].textures} textures and ${cycles[0].programs} shader programs. Each return left all doors closed.</p>
<p>All 118 tests and ${format(5072)} clearance checks passed. Phone emulation covered two-finger controls, entry, and clock changes.</p>
</section><footer><small>Still to verify</small>
<p>Stage 9 remains open for sustained frame rates, heat and real touch controls on desktop and mobile hardware. These software measurements cannot establish device performance.</p></footer></main></html>`
const file = resolve(base + 'Moonpine-09.html')
writeFileSync(file, html)
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' })
try {
  for (const width of [320, 390, 1024]) {
    const p = await browser.newPage({
      viewport: { width, height: 844 },
      isMobile: width < 500,
    })
    await p.setContent(readFileSync(file, 'utf8'))
    const stats = await p.evaluate(() => [
      document.documentElement.scrollWidth,
      [...document.images].filter((i) => i.complete && i.naturalWidth).length,
    ])
    assert.deepEqual(stats, [width, 4])
    console.log('Sheet passed', ...stats)
    if (width === 390)
      await p.screenshot({ path: base + 'sheet.png', fullPage: true })
    await p.close()
  }
} finally {
  await browser.close()
}
