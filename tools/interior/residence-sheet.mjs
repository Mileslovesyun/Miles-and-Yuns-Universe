// Portable review of the furnished rooms. All images come from the fixed residence poses.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const dir = 'evidence/interior/08b/'
const poses = JSON.parse(readFileSync('tools/interior/residence.json'))
const rooms = [
  [
    'bedroom',
    'The royal bedroom',
    'Drawn curtains frame a star above the headboard. A gold rosette repeats on the canopy, quilt and rug.',
  ],
  [
    'salon',
    'The drawing room',
    'A moonlit winter landscape hangs beside the hearth. The mantel carries fresh evergreen, a wreath and candles.',
  ],
  [
    'dinner',
    'The royal table',
    'Six places are set with folded napkins, cutlery and gilt goblets around the flowers.',
  ],
  [
    'kitchen',
    'The kitchen',
    'A loaf on the board, fruit and a row of spices bring colour to the marble and copper.',
  ],
  [
    'library',
    'The royal library',
    'Different heights and gilt bands break up the rows of leather bindings. A quill waits at the desk.',
  ],
  [
    'christmas',
    'The Christmas collection',
    'Baubles hang between layered fir branches above a small pile of ribboned presents.',
  ],
  [
    'tea',
    'Tea by the conservatory',
    'Two cups and a pot sit just inside the east wing, keeping the view through the glass unchanged.',
  ],
  [
    'lounge',
    'The private lounge',
    'Embroidered cushions and brass studs dress the blue sofa opposite the reading chair.',
  ],
  [
    'bath',
    'The private bath',
    'A brass tap curves over the marble rim. Folded towels and coloured bottles sit on the vanity.',
  ],
  [
    'study',
    'The private study',
    'The desk holds a quill, an ink bottle and a stack of bound volumes.',
  ],
  [
    'gallery',
    'The Memory Gallery',
    'The gilt frames have new corner details. Both mounts are blank for your photographs.',
  ],
  [
    'letters',
    'The Memory Room',
    'Sealed letters rest below a pair of small frames, ready for your own keepsakes.',
  ],
  [
    'archive',
    'The attic archive',
    'Brass straps and a lock secure the wooden trunk beside the low bookcase.',
  ],
  [
    'instruments',
    'Below the glass dome',
    'The blue and brass telescope stands on a wooden tripod in the adjoining room.',
  ],
]
assert.deepEqual(rooms.map(([k]) => k).sort(), Object.keys(poses).sort())
const number = (i) => String(i + 1).padStart(2, '0')
function still(key, title, before) {
  const path = (before ? 'evidence/interior/08/' : dir) + key + '.png'
  const image = execFileSync('convert', [
    path,
    '-quality',
    before ? '84' : '90',
    'jpeg:-',
  ]).toString('base64')
  return `<img alt="${title}, ${before ? 'earlier' : 'refined'} furnishings" src="data:image/jpeg;base64,${image}">`
}
const panels = rooms.map(([key, title, caption], i) => ({
  key,
  title,
  caption,
  label: `<h2><small>${number(i)}</small>${title}</h2>`,
  now: still(key, title, false),
  then: still(key, title, true),
}))
const start = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moonpine Castle · Furnishings</title>
<style>
*{box-sizing:border-box}
body{margin:auto;max-width:990px;padding:32px 5% 48px;background:#101c30;color:#fff2db;font:16px/1.5 system-ui,sans-serif}
header{text-align:center}
small,a,summary{color:#f0c585}
small{font:600 12px/1.4 system-ui;letter-spacing:.15em}
h1,h2{font:normal clamp(30px,7vw,50px)/1.2 Georgia,serif;margin:12px 0}
h2{display:flex;align-items:center;gap:14px;font-size:clamp(21px,4vw,30px)}
p{color:#d4ddeb;margin:12px auto;max-width:52em}
figure{margin:28px auto 18px;border-top:1px solid #485065;padding-top:6px}
img{display:block;width:100%;height:auto;border-radius:3px}
summary{cursor:pointer;padding:12px 0}
details{background:#192a43;padding:0 16px;border-radius:4px}
details[open]{padding-bottom:16px}
nav{display:flex;gap:4px 18px;justify-content:center;flex-wrap:wrap;margin:18px auto 12px}
a{display:inline-block;font-size:.875rem;text-underline-offset:.3em;padding:9px 2px}
footer{text-align:center}
</style><body><header id="top"><small>INTERIOR &nbsp; ✧ &nbsp; STAGE 08B</small><h1>Moonpine Castle</h1>`
const nav = panels
  .filter((_, i) => [0, 2, 4, 8, 10, 12].includes(i))
  .map(
    ({ key, title }) => `<a href="#${key}">${title.replace(/^The /, '')}</a>`,
  )
  .join(' ')
const html =
  start +
  `<p>Fourteen rooms at walking height. Open the earlier view under each picture to compare the furnishings from the same spot.</p><nav>${nav}</nav></header>` +
  panels
    .map(
      ({ key, label, now, then, caption }) =>
        `<figure id="${key}">${label}${now}<figcaption><p>${caption}</p></figcaption><details><summary>Compare earlier view</summary>${then}</details></figure>`,
    )
    .join('') +
  '<footer><a href="#top">Back to the room index ↑</a></footer></body></html>'
writeFileSync(dir + 'Moonpine-Stage-8b.html', html)
const sheet =
  start +
  `<p>Furnishings of the royal residence</p></header>` +
  panels
    .slice(0, 6)
    .map(({ label, now }) => `<figure>${label}${now}</figure>`)
    .join('') +
  '</body></html>'
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium' })
try {
  for (const width of [320, 390, 1024]) {
    const page = await browser.newPage({
      viewport: { width, height: 840 },
      isMobile: width < 600,
    })
    await page.setContent(html)
    await page.locator('summary').first().click()
    assert.equal(
      await page.locator('details[open] img').first().isVisible(),
      true,
    )
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    )
    assert.equal(
      await page.evaluate(
        () =>
          Array.from(document.images).filter(
            (i) => i.complete && i.naturalWidth > 0,
          ).length,
      ),
      panels.length * 2,
    )
    console.log(
      'PASS',
      width,
      'px, all 28 images, earlier view, horizontal fit',
    )
    await page.close()
  }
  const page = await browser.newPage({
    viewport: { width: 520, height: 844 },
    deviceScaleFactor: 1.5,
  })
  await page.setContent(sheet)
  await page.screenshot({
    path: dir + 'Moonpine-Stage-8b.jpg',
    quality: 91,
    fullPage: true,
  })
} finally {
  await browser.close()
}
