"""Current D boards. Coordinates correspond to the revised terrace layout."""
from pathlib import Path
def board(name,title,contents):
    Path('art/references/'+name+'.svg').write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="1560" height="780" fill="#ffeac5" font-family="Georgia,serif">
    <rect width="1560" height="780" fill="#152841"/>
    <text x="65" y="58" font-size="18" letter-spacing="4">MOONPINE    /    D    •    CASTLE STUDY</text>
    <text x="60" y="131" font-size="55">{title}</text>{contents}</svg>''')
def key(labels):
    lines=''
    for i,(title,description) in enumerate(labels):
        lines+=f'<text x="915" y="{224+104*i}" font-size="28">{title}</text><text x="915" y="{259+104*i}" fill="#c0d5ea" font-size="21">{description}</text>'
    return lines
board('castle','The spire and the glass dome','''
<rect x="60" y="180" width="790" height="505" fill="#7994b4" rx="6"/>
<path fill="#e5ceb1" d="M128 639V447L239 366H405L489 423H619L694 333L759 429V639Z"/>
<path fill="#314465" d="M185 445L237 338H590L650 437Z M606 428L695 320L771 431L750 427L695 352L633 429Z"/>
<path fill="#f8e2c4" d="M127 639V380H228V639ZM285 639V430L354 295L423 430V639ZM518 639V364H636V639Z"/>
<path fill="#314465" d="M117 384Q146 358 177 208Q208 358 238 384ZM269 435L354 269L438 435L413 426L354 304L294 426ZM143 559L207 513L268 559Z"/>
<path fill="#a9e1f0" stroke="#344e6d" stroke-width="5" d="M514 365C514 211 640 211 640 365ZM630 638V557L692 514H748L811 557V638Z"/>
<path stroke="#446487" stroke-width="4" fill="none" d="M545 365Q545 246 577 248Q609 246 609 365M577 248V365M632 557H811M718 516V638M693 515L670 557V638M748 515L770 557V638"/>
<path fill="#b79b88" d="M159 639V559H251V639H232V594A27 27 0 0 0 178 594V639Z"/>
<rect x="96" y="639" width="732" height="9" fill="#d3e3f8"/>
<text x="64" y="730" font-size="20" fill="#c0d5ea">Silhouette study   /   Looking north from the pond</text>'''+key([('01   West spire','Tapered slate-blue roof · 24.15 m'),('02   Central gable','Steep and forward of the main ridge'),('03   East rotunda','Glazed crown above a round stone shaft'),('04   Conservatory','Low glazed pavilion at ground level'),('05   Entrance','Left porch and two flights beside the ice')]))
board('site','The walk from the bridge','''<text x="112" y="206" font-size="21">N ↑</text>
<g transform="translate(412 322) scale(9.6)">
<rect x="-17" y="-15" width="40" height="51" fill="#7a92b1"/>
<rect x="-17" y="-15" width="40" height="29" fill="#b1c9d6"/>
<rect x="-9" y="36" width="8" height="8" fill="#e0bd99"/>
<ellipse cx="10.2" cy="23.8" rx="7.9" ry="6.2" fill="#385f92" stroke="#c2e3f3" stroke-width=".4"/>
<g fill="#324a6a" stroke="#1b3652" stroke-width=".2">
<path d="M-9.5 -5H-7V-8.9H-2.45V-12H4.85V-8.9H17V-5H18V2H17V3H9V6H-9.5Z"/>
<rect x="-3.2" y="-5" width="6.4" height="12.4"/>
<circle cx="-9.65" cy="4.6" r="2.45"/>
<rect x="-7.55" y="5.8" width="5.1" height="5.75"/>
<circle cx="10.3" cy="4.4" r="2.8" fill="#86daef"/>
<circle cx="16.6" cy="4.5" r="4.6" fill="#86daef"/>
</g>
<path d="M-7.1 26V14H-2.9V26Z" fill="#ebd6bc"/>
<path d="M-5 44V6" stroke="#ffcb5e" stroke-width=".6" stroke-dasharray="1.2 .7"/>
</g><path d="M69 618H165" stroke="#f8dfb4" stroke-width="5"/><text x="69" y="660" font-size="19">10 m</text>'''+key([('01   Bridge','Three spans · 36 m long · level at +20 m'),('02   Lower terrace','One oval pond on the east side'),('03   Ascent','Two stair flights · 5 m total rise'),('04   Upper terrace','Castle floor at +25 m above the square'),('05   Porch','Sheltered approach to the outer door')]))
