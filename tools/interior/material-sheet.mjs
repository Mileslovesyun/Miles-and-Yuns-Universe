import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const root='evidence/interior/06/final/'
function picture(path,label,sample=false){
  const jpg=execFileSync('convert',[path+'.png',...(sample?['-resize','320x320']:[]),'-quality','86','jpeg:-'])
  return `<figure><img alt="${label}" src="data:image/jpeg;base64,${jpg.toString('base64')}"><figcaption>${label}</figcaption></figure>`
}
const views=[
  ['bedroom','Royal bedroom · midnight velvet'],
  ['doors','Walnut doors · gold inlay'],
  ['open','View onto the balcony'],
  ['../recheck/stone','Entrance · stone compass'],
  ['grand','Grand staircase · oak and brass'],
  ['salon','Drawing room · marble hearth'],
  ['memory','Memory Gallery · parquet'],
  ['vault','Ceiling rose · gilded ribs']
]
const samples=[
  ['velvet','Velvet · 32 cm'],['upholstery','Upholstery · 48 cm'],
  ['linen','Linen · 28 cm'],['leather','Leather · 45 cm'],
  ['ceramic','Glazed tile · 80 cm'],['bookCloth','Book cloth · 32 cm'],['paper','Paper · 30 cm']
]
writeFileSync(root+'Moonpine-materials.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Moonpine · Materials</title>
<style>
body{background:#101b30;color:#f9efda;max-width:820px;margin:auto;padding:6vw 4vw;font:16px/1.55 system-ui}
h1,h2{font:normal 2rem Georgia;margin:.6em 0}small,figcaption{color:#ebc589}small{letter-spacing:.18em}
figure{margin:0 0 1.6rem}img{width:100%;border-radius:4px}div{display:grid;grid-template-columns:1fr 1fr;gap:12px}
p{color:#ced9e9}figcaption{font-size:.92rem}
</style><small>MOONPINE CASTLE · 06</small><h1>Royal interiors</h1>
<p>Eight stills from the castle. Lighting and furnishings follow in stages 7 and 8.</p>
${views.map(([key,label])=>picture(root+key,label)).join('')}
<h2>Material library</h2><p>Each swatch shows one repeat in unlit color. The bedroom uses velvet. The other samples are ready for furnishing.</p>
<div>${samples.map(([key,label])=>picture('public/assets/interior/'+key+'-albedo',label,true)).join('')}</div></html>`)
