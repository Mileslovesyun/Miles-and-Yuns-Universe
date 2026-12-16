"""Compare every outside and through-glass control, including the sealed return."""
import json
import os
from pathlib import Path

import numpy as np
from PIL import Image

audit = Path('docs/interior-audit')
out = Path(os.getenv('MOONPINE_EVIDENCE', 'evidence/interior/02/recheck'))
views = set()
for file in ['views.json', 'extra.json']:
    views.update(json.loads((audit / 'inspection' / file).read_text()))
# These two cameras were deliberately inside the original solid stone.
views -= {'inside-hall', 'inside-west'}
assert len(views) == 20
failures = []
for key in sorted(views):
    original = audit / 'screenshots' / (key + '.png')
    current = out / (key + '.png')
    a, b = [np.array(Image.open(p).convert('RGBA'), dtype=np.int16)
            for p in (original, current)]
    assert a.shape == b.shape
    delta = np.abs(a - b).max(axis=2)
    print(key, 'different', np.count_nonzero(delta), 'peak', delta.max())
    if delta.any():
        failures.append(key)
if failures:
    raise SystemExit('Different images ' + ', '.join(failures))
print(len(views), 'unchanged exterior and glazed controls')
