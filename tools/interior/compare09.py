"""Check the paired software renders and record the exact scope of the comparison."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--residence', action='store_true', help='compare the refined furnishings with the Stage 09 build')
parser.add_argument('--packed', action='store_true', help='compare 08b with Stage 09b')
args = parser.parse_args()
residence = args.residence
base = Path('evidence/interior/09')
pair = (base / 'after', base.parent / '08b/walk') if residence else (base / 'before', base / 'after')
if args.packed:
    pair = (base.parent / '08b/walk', base.parent / '09b/walk')
before, after = [json.loads((d / 'profile.json').read_text()) for d in pair]
for field in ['renderer', 'viewport', 'pixels']:
    assert before['startup'][field] == after['startup'][field], field
assert len(before['frames']) == len(after['frames']) == 9
assert before['startup']['textureCount'] == (31 if args.packed else 30)
assert after['startup']['textureCount'] == (31 if residence or args.packed else 30)
for a,b in zip(before['frames'], after['frames'], strict=True):
    name = a['name']
    assert name == b['name']
    assert a['visible'] == b['visible']
    images = [np.asarray(Image.open(d / (name + '.png')).convert('RGBA'),dtype=np.int16)
              for d in pair]
    delta = np.abs(images[1] - images[0]).max(axis=2)
    if name in {'return','dome','garden'}:
        assert delta.max() == 0, name
    print(name, 'different pixels', np.count_nonzero(delta), 'peak',delta.max(),
          'draws',a['calls'],b['calls'],'triangles',a['triangles'],b['triangles'])
for k in ['calls','triangles']:
    av,bv = [sum(f[k] for f in r['frames']) for r in [before,after]]
    print(k,av,bv,round(100*(bv/av-1),2),'%')
for k in ['buffers','texBytes']:
    av,bv = [r['frames'][0][k] for r in [before,after]]
    print(k,av,bv,round(100*(bv/av-1),2),'%')
rows = json.loads((pair[1] / 'cycles.json').read_text())
assert [r['cycle'] for r in rows] == list(range(11))
cycles = rows[1:]
assert all(r['pending'] == 0 for r in cycles)
assert len(cycles)==10 and all(r['nodes']==42 for r in cycles)
for k in ['programs','geometries','textures','pending']:
    assert len(set(r[k] for r in cycles))==1
    print(k,cycles[0][k])
for k in ['usedSize','backingStorageSize']:
    values=[r['heap'][k] for r in cycles]
    print(k,'min',min(values),'max',max(values),'end',values[-1])
if residence or args.packed:
    print('Concurrent captures. No timing comparison.')
    raise SystemExit(0)
for label, values in [('hall', [r['shots'][0]['ms'] for r in cycles]),('return',[r['shots'][1]['ms'] for r in cycles]),('route', [r['routeMs'] for r in cycles])]:
    print(label, 'ms mean, p95, p99', *(round(n,1) for n in [np.mean(values),*np.percentile(values,[95,99],method='inverted_cdf')]))
