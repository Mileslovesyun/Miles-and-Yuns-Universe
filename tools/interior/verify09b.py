"""Compare matching room renders and 09b startup runs with the 08b checkpoint."""
import json
import statistics
from pathlib import Path

import numpy as np
from PIL import Image

root = Path('evidence/interior')
out = root / '09b'
tour = json.loads(Path('tools/interior/residence.json').read_text())
assert len(tour) == 14
for name in tour:
    images = [np.array(Image.open(folder / (name + '.png')).convert('RGB'), dtype=np.int16)
              for folder in (root / '08b', out / 'rooms')]
    assert all(image.shape == (612, 935, 3) for image in images)
    delta = np.abs(images[0] - images[1])
    print(name, 'mean absolute RGB delta', round(float(delta.mean()), 6),
          'peak', int(delta.max()), 'pixels over 10', int((delta.max(axis=2) > 10).sum()))

# Validate representative seam pixels against the two neighbouring wall samples.
for name, x, y in [('letters', 118, 265), ('archive', 446, 226),
                   ('christmas', 578, 51), ('christmas', 754, 266)]:
    for folder in (root / '08b', out / 'rooms'):
        with Image.open(folder / (name + '.png')) as frame:
            row = np.array(frame.convert('RGB'))[y].astype(float)
            contrast = np.max(abs(row[x] - (row[x-1] + row[x+1])/2))
        print(folder.name, name, (x, y), 'local peak contrast', contrast)
        if folder == out / 'rooms':
            assert contrast < 8

if (out / 'cold').exists():
    runs = {}
    for build in ['before','after']:
        samples = [json.loads((out / 'cold' / (build + str(i)) / 'startup.json').read_text())
                   for i in (1,2,3)]
        assert all(r['textureCount'] == 31 for r in samples)
        runs[build] = samples
        for key in ['firstTexture', 'readyReadbackMs']:
            values = [round(s[key], 1) for s in samples]
            print(build, key, 'ms', values, 'median', statistics.median(values))
    for key in ['userAgent', 'renderer', 'viewport', 'pixels']:
        assert all(s[key] == runs['before'][0][key] for run in runs.values() for s in run)
