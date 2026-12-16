"""Moonpine massing studies. Common baseline, 4 px per metre."""
from pathlib import Path
out=['''<svg xmlns="http://www.w3.org/2000/svg" width="1560" height="780" viewBox="0 0 1560 780" font-family="Georgia,serif" fill="#ffebc5">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#324b72"/><stop offset="1" stop-color="#fbbda5"/></linearGradient></defs>
<rect width="1560" height="780" fill="#12243e"/>
<text x="65" y="59" font-size="16" letter-spacing="5">MOONPINE    /    ARCHITECTURE                                            D   •   01</text>
<text x="60" y="136" font-size="64">A castle above the winter valley</text>''']
for i,(title,note,forms) in enumerate([
('The Crown','Mirrored turrets frame the high keep.',[(-41,10,32,12),(-28,9,38,13),(0,48,29,11),(0,12,48,17),(28,9,38,13),(41,10,32,12),(0,78,12,6)]),
('The Crescent','A high western spire and descending wings.',[(-40,8,26,11),(-29,17,21,10),(-15,11,47,19),(-4,34,27,11),(12,7,32,13),(24,19,18,10),(36,9,34,14),(-28,7,28,10),(0,73,10,5),(-8,6,15,8),(8,6,15,8)]),
('The Lanterns','Twin peaks above a long, low gallery.',[(-39,9,20,10),(-26,11,44,16),(-12,18,23,11),(0,76,11,7),(16,25,21,9),(29,10,47,18),(40,7,22,10)])]):
    out.append(f'<g transform="translate({62+i*489} 182)"><rect width="458" height="380" rx="6" fill="url(#sky)"/><circle fill="#fff1cc" cx="353" cy="87" r="28"/><path d="M0 298L70 220L160 301L298 246L351 274L458 196V380H0" fill="#7786a4"/><g transform="translate(229 318) scale(4 -4)">')
    for x,w,h,r in forms:
        a=x-w/2;b=x+w/2;c=w*.25 if w>=15 else 0
        out.append(f'<path fill="#1a2b48" d="M{a} 0V{h}h-1L{x-c} {h+r}H{x+c}L{b+1} {h}H{b}V0Z"/>')
        if w<15:out.append(f'<rect fill="#1a2b48" x="{a-.42}" y="{h-5}" width="{w+.84}" height="5"/>')
    out.append('<path fill="#1a2b48" d="M-57 -15L-44 0H44L57 -15Z"/></g>')
    out.append(f'<text y="436" font-size="34">{chr(65+i)}　{title}</text><text y="477" font-size="21" fill="#b5c8e2">{note}</text></g>')
out.append('<text x="65" y="735" font-size="18" fill="#e6be80" letter-spacing="2">SELECTED FOR BLOCKOUT     /     B     •     THE CRESCENT</text></svg>')
Path('art/references/castle.svg').write_text(''.join(out))
