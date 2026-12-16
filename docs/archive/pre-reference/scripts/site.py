from pathlib import Path
out=['''<svg xmlns="http://www.w3.org/2000/svg" width="1560" height="780" font-family="Georgia,serif" fill="#fff1d0"><rect width="1560" height="780" fill="#12243e"/><text x="62" y="62" font-size="19" letter-spacing="5">MOONPINE    /    SITE PLAN     •     D   02</text><text x="58" y="131" font-size="58">The Crescent</text><text x="660" y="118" font-size="21">N ↑</text>
<g transform="translate(402 334) scale(5.25)">
<path d="M-46 -34H46V34H18V46H-18V34H-46Z" fill="#607897" stroke="#adbad3" stroke-width=".5"/>
<path d="M-4 46H4V82H-4Z" fill="#d9c4a6"/>
<path d="M0 82V-2" stroke="#f0d98f" stroke-width="1" stroke-dasharray="2 1"/>
''']
for x,z,w,d in [(-4,-14,34,22),(-29,-4,17,32),(23,-11,16,30),(-19,13,22,7),(19,13,22,7),(29,7,8,13),(0,16,16,8)]:
    out.append(f'<rect x="{x-w/2}" y="{z-d/2}" width="{w}" height="{d}" fill="#dfbd95" stroke="#18273e" stroke-width=".5"/>')
for x,z,r in [(-16,-4,5.5),(-37,8,4),(-28,14,3.5),(12,-4,3.5),(36,-14,4.5),(-8,18,3),(8,18,3),(29,14,3.5)]:
    out.append(f'<circle cx="{x}" cy="{z}" r="{r}" fill="#20324f" stroke="#f1d095" stroke-width=".7"/>')
out.append('</g><path d="M87 670h105" stroke="#f2d694" stroke-width="5"/><text x="87" y="704" font-size="21">20 m</text>')
for j,(name,dim) in enumerate([('Moonspire','66 m high · west of the entry axis'),('Great keep','34 × 22 m · ridge at 38 m'),('Observatory','48 m high · east skyline'),('Gatehouse','6 × 8 m passage to the court'),('Forecourt','36 × 26 m · level at +25 m'),('Stone bridge','36 m long · three spans')]):
    y=186+87*j
    out.append(f'<text x="837" y="{y}" font-size="29">{name}</text><text x="838" y="{y+33}" font-size="21" fill="#b9ccde">{dim}</text>')
out.append('<text x="838" y="728" font-size="18" fill="#e6be80" letter-spacing="2">SOUTH    /    TO THE VILLAGE</text></svg>')
Path('art/references/site.svg').write_text(''.join(out))
