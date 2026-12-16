"""Validate matched OpenGL normal and albedo PNGs and reduce for WebGL."""
from PIL import Image
from pathlib import Path
import numpy as np
import sys
raw,dst=map(Path,sys.argv[1:3])
dst.mkdir(parents=True,exist_ok=True)
for name in ('ashlar','slate','granite'):
    def read(kind):
        im=Image.open(raw/f'{name}_{kind}.png').convert('RGB')
        if im.width!=im.height or im.width<512:raise ValueError(im.size)
        return im
    a,n=read('albedo'),read('normal')
    if a.size!=n.size:raise ValueError('unmatched dimensions')
    a=a.resize((512,512),Image.Resampling.LANCZOS)
    vectors=np.array(n.resize((512,512),Image.Resampling.BOX),dtype=float)/127.5-1
    vectors/=np.maximum(1e-6,np.linalg.norm(vectors,axis=-1,keepdims=True))
    gray=np.array(a,dtype=float).mean(2)
    dy,dx=np.gradient(gray)
    if not (np.std(gray)>3 and np.mean(dx*vectors[:,:,0])<0 and np.mean(dy*vectors[:,:,1])>0 and vectors[:,:,2].min()>.3):
        raise ValueError('Unexpected normal convention or flat export')
    print(name,n.size,'to 512, +Y, mean color',np.array(a).mean((0,1)).round(1))
    a.save(dst/f'{name}_albedo.png',optimize=True)
    Image.fromarray(((vectors+1)*127.5).round().astype('uint8')).save(dst/f'{name}_normal.png',optimize=True)
