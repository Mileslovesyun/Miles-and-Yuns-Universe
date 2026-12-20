import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const root = 'evidence/interior/05/'
const suites = process.argv.includes('--suites')
const joins = process.argv.includes('--joins')
const review = process.argv.includes('--review')
const title = review ? 'Inside Moonpine Castle' : joins ? 'Windows and passages' : suites ? 'The royal rooms' : 'The entrance hall'
const views = review ? [
  ['refined/arrival','Entrance hall'],
  ['refined/vault','Ceiling rose'],
  ['refined/grand','Grand staircase'],
  ['suites/salon','South drawing room'],
  ['suites/hearth','North lounge'],
  ['suites/supper','Dining gallery'],
  ['refined/return','Upper landing'],
  ['suites/bedroom','Royal bedroom'],
  ['joins/private-windows','Private lounge'],
  ['joins/threshold','Memory Room'],
  ['joins/balcony-view','The north terrace'],
  ['review/library','Library shelving'],
  ['review/upper-join','The new arch surround'],
  ['review/library-reverse','From the upper stair'],
  ['joins/spiral','West tower'],
  ['suites/ridge-study','Attic rafters'],
] : joins ? [
  ['east-windows','The east wing'],
  ['private-windows','The private lounge'],
  ['west-windows','West residence'],
  ['threshold','Memory Room · closed'],
  ['balcony-view','Memory Room · open'],
  ['upper-join','Above the library shelves'],
  ['spiral','West tower stair'],
] : suites ? [
  ['salon','The south drawing room'],
  ['hearth','The north lounge'],
  ['supper','Dining gallery'],
  ['bedroom','Royal bedchamber'],
  ['keepsakes','Memory Room'],
  ['archive','Archive rafters'],
  ['ridge-study','Above the ridge stair'],
  ['tower-study','The west spiral'],
] : [
  ['arrival','From the front doors'],
  ['vault','The twelve-rib ceiling'],
  ['arcade','West wall tracery'],
  ['grand','At the foot of the stair'],
  ['return','The upper landing'],
  ['hall-east','Toward the living room'],
  ['memory','Memory Gallery'],
  ['library','Library recess'],
]
const body = views.map(([key,title],index) => {
  const data = execFileSync('convert',[root+(review?'':joins?'joins/':suites?'suites/':'refined/')+key+'.png','-quality','89','jpeg:-'])
  return `<section><h2><small>${String(index+1).padStart(2,'0')}</small> ${title}</h2><img alt="${title}" src="data:image/jpeg;base64,${data.toString('base64')}"></section>`
}).join('')
writeFileSync(root+(review?'Moonpine-architecture.html':joins?'Moonpine-windows.html':suites?'Moonpine-rooms.html':'Moonpine-hall.html'), `<!doctype html><html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moonpine • ${title}</title>
<style>
body{margin:auto;max-width:900px;background:#101c31;color:#faf1dc;font:16px/1.55 system-ui;padding-bottom:48px}
header{padding:36px 5% 4px}small{font:13px system-ui;letter-spacing:.16em;color:#edbe76;margin-right:10px}
h1,h2{font:normal 38px Georgia;margin:.4em 0}h2{font-size:24px;padding:18px 5% 6px}
p{color:#cfdbec}img{width:100%;display:block}
</style><header><small>MOONPINE CASTLE · STAGE 05</small>
<h1>${title}</h1><p>${views.length} still views from the architectural study. Surface finishes, furniture and decorative lighting will follow. Pinch to zoom.</p></header>${body}</html>`)
