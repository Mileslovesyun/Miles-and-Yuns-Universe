"""Periodic height fields for the architectural finish study."""
from pathlib import Path
import numpy as np
from PIL import Image
out=Path('public/assets/interior')
rng=np.random.default_rng(202612)
N=512
v,u=(np.indices((N,N))+.5)/N
def field(nx,ny):
    a=rng.normal(size=(ny,nx))
    x,y=u*nx,v*ny
    i,j=x.astype(int),y.astype(int)
    s,t=x-i,y-j
    s,t=s*s*(3-2*s),t*t*(3-2*t)
    return sum(a[(j+b)%ny,(i+c)%nx]*(t if b else 1-t)*(s if c else 1-s)
               for b in (0,1) for c in (0,1))
def write(name,base,relief,repeat):
    x,y=[(np.roll(relief,-1,i)-np.roll(relief,1,i))*N/(2*repeat) for i in (1,0)]
    n=np.stack((-x,y,np.ones_like(x)),axis=-1)
    n/=np.linalg.norm(n,axis=-1,keepdims=True)
    for channel,data in [('albedo',base),('normal',(n+1)*127.5)]:
        pixels=np.clip(data,0,255).round().astype('uint8')
        assert pixels.shape==(N,N,3)
        if channel=='normal':
            assert pixels[:,:,2].min()>127 and pixels[:,:,:2].std()>1
        path=out/(name+'-'+channel+'.png')
        Image.fromarray(pixels).save(path)
        assert np.array_equal(np.asarray(Image.open(path)),pixels)
        print(name,channel,pixels.mean(axis=(0,1)),pixels.std(axis=(0,1)))
