// Standalone phone review. CSS selection also works without JavaScript.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const out = 'evidence/interior/04/'
const hours = [[12,'Day'],[17,'Sunset'],[18,'Evening'],[23,'Night']]
const shot = (hour, scene, label) => {
  const bytes = execFileSync('convert', [out+'final/'+hour+'-'+scene+'.png',
    '-quality','87','jpeg:-'])
  return `<img alt="${label}, ${hour}:00" src="data:image/jpeg;base64,${bytes.toString('base64')}">`
}
writeFileSync(out+'Moonpine-light.html', `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moonpine Castle • Winter light</title>
<style>
body{max-width:880px;margin:auto;background:#101e32;color:#fff4dc;font:16px/1.5 system-ui}
header,h2,p,aside{padding:0 5%}header{padding-top:26px}
h1,h2{font:normal 38px Georgia;margin:.3em 0}h2{font-size:27px;margin-top:1em}
p{color:#cbdaee;margin:8px 0 16px}small{color:#e4be87;letter-spacing:.17em}
img{width:100%;display:block}input{position:absolute;opacity:0}
nav{display:flex;margin:20px 4%;gap:4px}
label{flex:1;text-align:center;border:1px solid #526076;padding:11px 0;font-size:14px;border-radius:10px;cursor:pointer}
article{display:none}
${hours.map(([h])=>`#t${h}:checked~article.t${h}{display:block}
#t${h}:checked~nav label[for=t${h}]{background:#f3d6a5;color:#17243a}
#t${h}:focus-visible~nav label[for=t${h}]{outline:3px solid white}`).join('\n')}
aside{padding-block:24px;border-top:1px solid #526076;margin-top:25px;color:#cbdaee}
</style><header><small>MOONPINE CASTLE • 04</small><h1>Winter light</h1></header>
<p>Choose a time to compare still views from the same cameras. The rooms show the first lighting pass before finishes and furniture.</p>
${hours.map(([h])=>`<input id="t${h}" type="radio" name="time" ${h===18?'checked':''}>`).join('')}
<nav>${hours.map(([h,n])=>`<label for="t${h}">${n}</label>`).join('')}</nav>
${hours.map(([h])=>`<article class="t${h}"><p>${h}:00 · South terrace${h===18?' · Approved evening':''}</p>
${shot(h,'front','Castle from the pond')}<h2>Entrance hall</h2>${shot(h,'hall','Entrance hall and staircase')}
${h===12||h===23?`<h2>Moon Observatory</h2>${shot(h,'dome','Glass dome')}<h2>Winter garden</h2>${shot(h,'garden','Conservatory palm')}`:''}</article>`).join('')}
<aside>Day and Night include views through the two glass roofs. In the live project, open Display settings to set any minute of the day.</aside></html>`)
