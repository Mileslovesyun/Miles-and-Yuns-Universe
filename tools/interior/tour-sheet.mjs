import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const stage=process.argv[2] || '07'
const dir='evidence/interior/'+stage+'/'
const lights=[
  ['pendants/arrival','The entrance chandelier'],
  ['pendants/salon','Drawing room · electric fire'],
  ['pendants/bedroom','Royal bedroom · garland correction'],
  ['pendants/keepsakes','Memory Room'],
  ['pendants/return','Return landing'],
  ['12-glass','Conservatory · noon'],
  ['17-garden','Palm pavilion · sunset'],
  ['18-tower','Moon tower · winter evening'],
  ['23-dome','Observatory · night'],
]
const views=stage==='07'?lights:Object.entries(JSON.parse((await import('node:fs')).readFileSync('tools/interior/residence.json'))).map(([key,[label]])=>[key,label])
const title=stage==='07'?'Winter light':'The royal residence'
const body=views.map(([key,label],i)=>{
  const data=execFileSync('convert',[dir+key+'.png','-resize','820x540>','-quality','84','jpeg:-'])
  return `<figure><figcaption><small>${String(i+1).padStart(2,'0')}</small> ${label}</figcaption><img src="data:image/jpeg;base64,${data.toString('base64')}" alt="${label}"></figure>`
}).join('')
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Moonpine · ${title}</title><style>
body{margin:auto;max-width:830px;background:#0e1b30;color:#fff3db;font:16px/1.5 system-ui;padding:6vw 4vw}
h1,figcaption{font:normal 2.25rem Georgia;margin:.5em 0}small{font:13px system-ui;letter-spacing:.16em;color:#edbe76;margin-right:.5rem}
figure{margin:2rem 0}figcaption{font-size:1.35rem}img{width:100%;display:block;border-radius:4px}
p{color:#ccd7e8}</style><small>MOONPINE CASTLE · ${stage}</small><h1>${title}</h1>
<p>${views.length} still views from the castle. Pinch to zoom.</p>${body}</html>`
writeFileSync(dir+'Moonpine-'+stage+'.html',html)
const b=await chromium.launch({executablePath:'/usr/bin/chromium'})
try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true})
  await p.setContent(html)
  const result=await p.evaluate(()=>[document.documentElement.scrollWidth,[...document.images].filter(i=>i.naturalWidth>0).length])
  console.log('Width, images loaded',result)
  assert.deepEqual(result,[390,views.length])
}finally{await b.close()}
