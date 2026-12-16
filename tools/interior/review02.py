"""Build the offline Stage 2 review from unmodified production captures."""
from base64 import b64encode
from pathlib import Path
import re

base = Path("evidence/interior/02/recheck")
pairs = re.findall(r"^(.+) different 0 peak 0$", (base / "difference.log").read_text(), re.M)
assert len(pairs) == 20
assert (base / "threshold.png").read_bytes() == (base / "outsideAgain.png").read_bytes()
assert "Continuous entry and return passed" in (base / "browser.log").read_text()
assert "Total 5072 failed 0" in (base / "clearance.log").read_text()

out = ['''<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moonpine Castle · The interior walk</title>
<style>
*{box-sizing:border-box}html{background:#101c2a;color:#f5f3ef}
body{max-width:850px;margin:auto;font:16px/1.55 system-ui,sans-serif}
header,article,footer{padding:clamp(18px,5vw,44px)}
header{background:#172b40;border-bottom:1px solid #ac905d}
h1,h2{font:normal 2.1em/1.12 Georgia,serif;margin:12px 0}
h1{font-size:clamp(2.4em,7vw,4em)}small,summary,b{color:#f4cf8f}
small{letter-spacing:.16em}p{margin:.6em 0;color:#c9d9e9}
figure{margin:0}img{width:100%;display:block}
section{border-bottom:1px solid #37475b}article{padding-bottom:18px}
summary{padding:14px 0;cursor:pointer}details{margin:0 0 15px}
aside{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:24px}
b{font:normal 1.95em Georgia,serif;display:block}aside div{font-size:14px;border-top:1px solid #64788d;padding-top:10px}
</style>
<header><small>MOONPINE CASTLE &nbsp; / &nbsp; 02</small>
<h1>The interior walk</h1><p>Spatial study · Desktop Chromium</p>
<p>These views show the structure and walking routes. The plain surfaces make the floor edges and openings easier to see before finishes, lighting and furniture are added.</p>
<aside><div><b>42</b>route stops</div><div><b>5,072</b>mesh checks</div><div><b>20</b>unchanged views</div></aside></header>''']

def picture(key, alt):
    data = b64encode((base / (key + ".png")).read_bytes()).decode()
    return f'<figure><img alt="{alt}" src="data:image/png;base64,{data}"></figure>'

for number, (key, title, story, other, caption) in enumerate([
    ("opened", "From the porch", "The paired doors open into the west hall. The visitor walked inside, closed and reopened the doors, then returned to the same point on the porch. The two closed frames match exactly.", "threshold", "See the same view with doors closed"),
    ("upper-landing", "The grand staircase", "Two return flights lead to the private level and two more to the upper landing. The Memory Room sits beside its gallery in the rear gable.", "stair", "See the approach from the entrance hall"),
    ("ridge", "Beneath the ridge", "A narrower stair climbs to the central attic. The separate tower pockets have their own spiral stairs.", "attic-return", "Look back along the archive"),
    ("dome-open", "The Moon Observatory", "At the top of the east spiral, a landing leads through the guard opening onto the observation deck. The telescope is reserved for the enclosed room below.", "dome-stair", "Look up from the last turn"),
    ("winter-in","The winter garden","An opening in the east wing leads around the existing palm. Tea seating is reserved for the adjoining room to preserve the view through the glass.", "winter-out","Look back from the garden"),
    ("balcony-south","Above the terrace","Six balcony routes were walked in both directions. The seventh, on the garden bay, has no safe standing position after the rail clearance is deducted.", "balcony-north","See the north balcony"),
], 1):
    out.append(f'<section><article><small>{number:02d} / 06</small><h2>{title}</h2><p>{story}</p></article>')
    out.append(picture(key, title))
    out.append('<details><summary>' + caption + '</summary>' + picture(other, caption) + '</details></section>')

out.append('<footer><h2>Gate F comparison</h2><p>After cycling the openings, each closed view matched the original at 1,100 × 720 pixels, including the views through glass.</p><details><summary>All 20 comparison views</summary><p>' + ' · '.join(sorted(pairs)) + '</p></details><p>These are stills from the running castle. Only the entrance sequence uses the walking controls. The other images use fixed cameras. The route and geometry checks are separate automated tests.</p></footer></html>')
(base.parent / 'Moonpine-walk.html').write_text(''.join(out))
