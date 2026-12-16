"""Offline mobile sheet set, no external resources."""
from pathlib import Path
from base64 import b64encode
base=Path('evidence/interior/01')
out=['''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Moonpine • Interior survey</title>
<style>body{margin:0 auto;background:#112739;color:#fcf8ee;font:17px/1.48 system-ui;max-width:840px}header,section{padding:18px}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.12;margin:.4em 0}h1{font-size:42px}h2{font-size:30px}small{color:#e9be8e;letter-spacing:2px}img{width:100%;display:block}p{margin:.6em 0;color:#d2e1e8}section{border-top:1px solid #435566}</style>
<header><small>MOONPINE CASTLE  /  01</small><h1>Inside the castle</h1><p>Architectural feasibility study. The coloured areas show proposed rooms before walls and furnishings. North is up. Pinch to zoom.</p></header>''']
for i,(key,name,desc) in enumerate([
('ground','An offset entrance','From D051, turn toward the grand stair. The living room faces south. A tea alcove in the east wing opens into the existing palm garden.'),
('private','A quieter floor','The master suite faces the main gable. The Memory Gallery leads to a private room in the rear gable.'),
('upper','Two heights, one circuit','The short stair beside the Christmas room links the library wing to the higher central landing. The narrow ridge stair continues to the attic.'),
('attic','Three separate destinations','Only the central archive is reached from the ridge. Each tower has its own ascent. The telescope and seating belong below the glass.'),
('crowns','The two crowns','Test a compact west lookout and a flush opening in the observatory deck. Preserve the blue slate and all views through the dome.'),
('masks','Standing space','Teal shows the space remaining with 2.4 metres of headroom and a 30 cm perimeter allowance.'),
('sections','Through the roof','Geometry sections show the uncut solid masses. The dotted levels are screening heights, not continuous slabs.')],1):
    data=b64encode((base/(key+'.png')).read_bytes()).decode()
    out.append(f'<section><small>{i:02d} / 07</small><h2>{name}</h2><p>{desc}</p></section><img alt="{name}" src="data:image/png;base64,{data}">')
(base/'Moonpine-survey.html').write_text(''.join(out)+'</html>')
