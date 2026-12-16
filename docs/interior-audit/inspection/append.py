import json
from pathlib import Path
p=Path('CASTLE_GEOMETRY_INVENTORY.json')
g=json.loads(p.read_text())
g['estimates']['coreIntegratedUnionM3']=round(float(Path('inspection/volume.txt').read_text().splitlines()[0].split()[-1]),2)
g['estimates']['basis']='Gross integrated union of 11 stone volumes at 0.05 x 0.025 x 0.05 m. Other volumes compare flared projection with constant narrow barrel. Level areas at local 0/4.15/8.8/12.5, 2.4 m headroom, .30 m plan inset, before ducts or interiors.'
g['connection']={'name':'Three arch bridge','geometry':'Extruded stone span, deck, two parapets. Excludes estate lamp and snow trim.','worldMin':[26,-.5,-209],'worldMax':[34,21.04,-173],'worldCenter':[30,10.27,-191],'widthHeightDepth':[8,21.54,36],'rotationXYZdeg':[0,0,0],'profileBakedYdeg':90,'access':'Between uphill road and lower terrace, Y 20. No interior.'}
g['ornament']={'name':'West axis finial','source':'estate.ts pinnacle','worldAxisXZ':[25.35,-240.4],'worldTipY':50.368,'description':'highest observed runtime point, not part of the GLB dimensions'}
p.write_text(json.dumps(g,ensure_ascii=False,indent=2))
v={**json.load(open('inspection/views.json')),**json.load(open('inspection/extra.json'))}
def fmt(a):return ', '.join(str(x) for x in a)
t=['# Actual render catalogue','','All are production WebGL canvas captures with no HUD. Eye and target are world XYZ in metres. Last column is vertical field of view in degrees. Each link resolves from the audit root. A diagnostic pose does not imply visitor access. The only supported sky is winter evening.','','| Image | Eye | Target | FOV |','|---|---|---|---|']
for k,o in v.items():
 a=o['v'];t.append(f'| [{k}](screenshots/{k}.png) | {fmt(a[:3])} | {fmt(a[3:6])} | {a[6]} |')
Path('RENDER_CATALOGUE.md').write_text('\n'.join(t)+'\n')
