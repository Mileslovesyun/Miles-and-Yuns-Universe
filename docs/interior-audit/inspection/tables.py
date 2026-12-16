import json,statistics as st
from pathlib import Path
R=json.load(open('inspection/runtime.json'));V=json.load(open('inspection/views.json'));G=json.load(open('CASTLE_GEOMETRY_INVENTORY.json'));W=json.load(open('WINDOW_DOOR_INVENTORY.json'))['windowsAndDoors']
def xyz(v):return ', '.join(f'{n:g}' for n in v)
def table(names,rows):
 return '| '+' | '.join(names)+' |\n|'+'---|'*len(names)+'\n'+''.join('| '+' | '.join(map(str,r))+' |\n' for r in rows)
def out(p,s):Path(p).write_text(s)
rows=[]
for n,v in V.items():
 if not v['times']:continue
 s,t=zip(*v['times']);c=v['counts'];a=v['allocated']
 rows.append([n,round(1000/st.mean(t),3),round(st.mean(t)),f'{min(t):.0f}–{max(t):.0f}',round(st.median(s),1),c['calls'],c['triangles'],c['points'],a['geometries'],a['textures']])
out('PERFORMANCE_BASELINE.md',f"""# Gate F rendering baseline

**Measured in a software renderer.** Debian 13 x86-64 container, 2 CPU quota cores, 8 GiB memory limit, no /dev/dri, Chromium {R['browser']} headless via Playwright 1.66.0. {R['device']}. Local HTTP, fresh browser profile, production dist, 1100 × 720 pixels, DPR 1, Balanced, antialias on. These are forced render costs, not desktop game FPS. Camera coordinates and all five raw samples per viewpoint are in [views.json](inspection/views.json).

{table(['View','Effective FPS','Mean ms','Range ms','Submit median ms','Calls','Triangles','Points','Geom¹','Tex¹'],rows)}
¹ Renderer.info.memory cumulative allocated geometry and texture object counts, including prior views. Calls and triangles are per last warmed render, counters reset before each, including additional reflection draws when triggered. The whole loaded scene references {R['geometryCount']} distinct geometry, {len(R['materials'])} material and {len(R['textures'])} direct texture objects across all views, including hidden groups. Material count per visible frame was not instrumented. [Runtime data](inspection/runtime.json) enumerates materials and map references.

## What the timer includes

[Probe](inspection/capture.mjs) exposes the current scene and camera in the intercepted script response for this Playwright page only. It submits one warm-up render, then five fixed-time updates with the normal scene update, renderer and a 1-pixel synchronous WebGL readback. Effective throughput equals 1000 divided by mean elapsed ms including readback, excluding animation frame waits, PNG encoding and the warm-up. Submit ends before readback and may still include driver stalls. Software mode normally idles when clean and freezes ambient animation. Real motion, window compositing, shadow rebuilds on zone changes, first draw compilation and hardware GPU time are outside this benchmark. Few draws can still be slow at the porch where close opaque and blended surfaces fill the viewport. Software rasterization and synchronization dominate these timings. Shader cost, overdraw and individual CPU/GPU contributions were not profiled independently.

Cold local navigation to first square render submission took {R['squareTime']/1000:.2f} s and castle-ready flag {R['readyTime']/1000:.2f} s. Second fresh run reached those markers at 3.01 and 11.64 s. These are browser performance.now markers from navigation start under route interception, not network SLAs or paint completion.

## Size and memory

"""+table(['Deployed file','Bytes'],[(str(p.relative_to('../../dist')),p.stat().st_size) for p in sorted(Path('../../dist').rglob('*')) if p.is_file()])+"""
The production JS total is 754,721 bytes, about 204.46 kB gzip across main and lazy castle chunks per the build log. Main alone exceeds the 500 kB advisory. Original GLBs, maps, local logs and the offline tools have different lifetimes. Only dist is served.

**Estimate** 22.50 MiB of direct texture objects, summing width × height × 4 bytes × 4/3 for generated mip chains across the runtime list. Includes repeated loaders and canvas labels, excludes driver sharing, uniforms, cubemaps, render targets, framebuffers, multisampling, depth, shadows and geometry buffers. The six castle maps contribute 8 MiB. A 2048² 32-bit depth surface alone would add 16 MiB. Actual VRAM is NOT VERIFIED.

## Budget assessment

Historical project targets are 60 FPS desktop at 1080p (16.7 ms), 30 reduced (33.3 ms), 250 typical / 400 complex calls, 1–2 M visible triangles / 3 M peak and 512 MiB active textures. Earlier Gate E garden north view recorded 276 calls and 1.66 M submitted triangles, including passes. The new inside-glass probe recorded """+str(V['inside-glass']['counts']['calls'])+""" calls even before adding rooms. Prior and current views, passes and resolutions differ. No defensible guaranteed extra frame time or memory budget follows. Do not subtract this table from target caps and spend the difference.

Prefer local room groups with visibility controlled by openings, shared textures and deferred neighboring loads. A monolithic scene simplifies camera continuity but draws hidden groups behind walls because frustum culling alone cannot reject them. Groups alone save submissions, not residency. Streaming reduces memory but adds stalls and retry/disposal complexity. Conservative doorway visibility can keep through-views and reflected neighbors while avoiding broad GPU occlusion queries. Keep a coarse exterior visible through glazing. Measure loaded and cold transitions, worst through-views, memory after repeat visits, 95th/99th percentile frame time and light counts on target devices before setting room budgets. No hardware, Safari, Edge, physical touch or uninterrupted real-time route certification here.
""")
out('inspection/components.md','# Measured GLB component schedule\n\nWorld XYZ metres. Baked mesh axes, zero Euler rotation. Centers are box midpoints, not pivots. Last column is estimated ground envelope with 30 cm inset, 2.4 m height before overlap. A dash assigns no separate room. See the survey for attachments, access and limits.\n\n'+table(['ID','Name','World center','W × H × D','Min','Max','Geometry','m²'],[(m['id'],m['name'],xyz(m['worldCenter']),xyz(m['widthHeightDepth']).replace(', ',' × '),xyz(m['worldMin']),xyz(m['worldMax']),m['type'],m['estimatedAreaBeforeOverlap'] or '—') for m in G['nodes']]))
out('inspection/openings.md','# Opening index\n\nXYZ in world metres at nominal sill center. Yaw in degrees from south toward east. IDs include doors. All are blind applied panels. See JSON for actual lit face, floor hypothesis and material.\n\n'+table(['ID','Host','Kind','World XYZ','W × H','Yaw','Local sill–apex','Overlap flag'],[(w['id'],w['building'],w['kind'],xyz(w['worldBase']),str(w['width'])+' × '+str(w['height']),w['yawDeg'],str(w['aboveTerrace'])+'–'+str(w['top']),w['overlapNote'] or '')for w in W]))
roles=['Glazing','Limestone','Slate caps','Tower stone','Light stone','Plinth','Iron','Door backing','Rock','Retaining','Snow','Path','Ice','Settlement lights','Firs','Hillside','Hillside','Planting','Lamp halos','Pond reflector','Stone trim','Shade trim','Iron trim','Wood trim','Lit panes / lamps','Gold','Dormer slate','Snow trim','Greenery','Berries','Pots','Escarpment','Paving','Crystals']
def prop(m,k):return round(m[k],3) if k in m else '—'
out('inspection/materials.md','# Runtime schedule\n\nM numbers are inspection identifiers in traversal order. Standard = MeshStandardMaterial. R/M = roughness / metalness. F = front, D = double, B = back. Texture IDs appear below. Normal is X scale. See parent inventory for shader overrides.\n\n'+table(['ID','Role','Name','Type','sRGB tint','R / M','Side','Transparent','Maps','Normal','Emission × intensity'],[(m['id'],roles[m['id']-110] if m['id']>=110 else 'World',m['name'],m['type'].replace('MeshStandardMaterial','Standard'),m.get('color','—'),str(prop(m,'rough'))+' / '+str(prop(m,'metal')),'FBD'[m['side']],m['transparent'],str(m['maps']),prop(m,'normal'),m.get('em','—')+' × '+str(prop(m,'intensity'))) for m in R['materials']])+'\n'+table(['ID','Map relative to public/assets','Pixels','Color space','Mipmaps'],[(t['id'],t.get('src') or 'generated',str(t['w'])+' × '+str(t['h']),t['space'] or 'NoColorSpace',t['mips']) for t in R['textures']]))
