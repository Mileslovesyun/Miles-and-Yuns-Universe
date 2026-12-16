"""Derive separate runtime greybox footprints from the surveyed plates."""
from pathlib import Path
import json
from shapely import box,Point,union_all,get_parts,Polygon
from shapely.geometry import shape
from shapely.geometry.polygon import orient
import numpy as np
floors=json.load(open('evidence/interior/01/survey.json'))['floors']
def poly(g):
    result=[]
    for p in get_parts(g):
        if p.area<.001:continue
        p=orient(p.simplify(.004))
        result.append([np.round(r.coords[:-1],4).tolist() for r in [p.exterior,*p.interiors]])
    return result
zones={float(y):{k:shape(p['boundary']) for k,p in f['zones'].items()} for y,f in floors.items()}
west=Point(-9.65,4.6);east=Point(10.3,4.4)
grand=box(-2.28,-4.1,2.4,-.1)
ridge=box(-.55,-.3,.55,5.37)
plates=[]
for y,p in zones.items():
    if y>14:continue
    a=union_all([g for k,g in p.items() if k!='07']).buffer(.004).buffer(-.004)
    if y==0:a=a.union(box(-6.12,4.9,-3.88,6.4))
    if y==0 or y==4.15:
        a=a.difference(west.buffer(1.27).union(east.buffer(1.27)))
    if y==7.3:
        a=a.difference(west.buffer(2.19).union(east.buffer(2.59)))
    if y==12.5:
        # The two 306 mm-wide transverse tips fail the 700 mm capsule
        # screen. Stop the occupied floor at the two connected ridges.
        a=a.intersection(box(-1.284,-4.70,1.284,7.11)
            .union(box(-.062,-11.78,2.462,-3.495))
            .union(west.buffer(2.2)).union(east.buffer(2.55)))
        a=a.difference(ridge.union(west.buffer(1.27)).union(east.buffer(1.27)))
    if y in [4.15,8.8]:a=a.difference(grand)
    plates.append(dict(level=y,geometry=poly(a),rooms={k:poly(g) for k,g in p.items() if k!='Link'}))
for c,y,r in [(west,8.19,2.04),(east,6.28,2.39)]:
    plates.append(dict(level=y,geometry=poly(c.buffer(r).difference(c.buffer(1.27))),rooms={}))
# Emit raw analysis inputs without transitive test dependencies.
Path('src/interior/plates.json').write_text(json.dumps(plates,separators=(',',':')))
