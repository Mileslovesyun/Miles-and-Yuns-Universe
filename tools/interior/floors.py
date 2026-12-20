"""Build tileable, 2.4 metre interior samples. Only writes new interior maps."""
from pathlib import Path
import numpy as np
from PIL import Image
out=Path('public/assets/interior')
out.mkdir(exist_ok=True)
N=512
rng=np.random.default_rng(614)
v,u=(np.indices((N,N))+.5)/N
def field(nx,ny):
    a=rng.normal(size=(ny,nx))
    x,y=u*nx,v*ny
    i,j=x.astype(int),y.astype(int)
    s,t=x-i,y-j
    return sum(a[(j+b)%ny,(i+c)%nx]*(t if b else 1-t)*(s if c else 1-s)
               for b in (0,1) for c in (0,1))
def write(name,base,height):
    dx,dy=[(np.roll(height,-1,i)-np.roll(height,1,i))*N/4.8 for i in (1,0)]
    n=np.stack([-dx,dy,np.ones_like(dx)],axis=-1)
    n/=np.linalg.norm(n,axis=-1,keepdims=True)
    for channel,data in [('albedo',base),('normal',(n+1)*127.5)]:
        pixels=np.clip(data,0,255).round().astype('uint8')
        assert pixels.shape==(N,N,3) and pixels.std()>2
        if channel=='normal':
            assert pixels[:,:,2].min()>127 and pixels[:,:,0].std()>1
        path=out/(name+'-'+channel+'.png')
        Image.fromarray(pixels).save(path)
        assert np.array_equal(np.asarray(Image.open(path)),pixels)
        print(path,pixels.mean(axis=(0,1)))
x,y=u*4,v*4
a,b=x.astype(int),y.astype(int)
s,t=np.abs(x%1-.5),np.abs(y%1-.5)
noise=field(6,6)*.62+field(14,14)*.24+field(45,45)*.12+field(161,161)*.045
veins=np.exp(-abs(noise+.15)*25)
edge=np.maximum(s,t)
grout=edge>.495
diamond=s+t>.864
stone=np.array([224,210,187])+((a+b)%2*-17+noise*10-veins*23)[...,None]
stone[diamond]=[47,57,78]
stone[abs(s+t-.864)<.009]=[182,139,73]
stone[grout]=[116,102,88]
write('polishedStone',stone,np.minimum(.49-edge,0)*.16+noise*.0003)
# Alternating four-strip basket weave with direction-specific grain.
turn=(a+b)%2==1
p=np.where(turn,x,y)
q=np.where(turn,y,x)
grain=np.where(turn,field(14,210),field(210,14))
tone=rng.normal(0,10,(4,4,4))[a,b,(q%1*4).astype(int)]
grain=grain*12+tone+4*np.cos(2*np.pi*(q*24+.19*field(14,14)))
joint=np.minimum(.5-np.abs(p%1-.5),(.5-np.abs(q*4%1-.5))/4)
wood=np.array([157,94,56])+grain[...,None]*[1,.78,.52]
wood[joint<.005]*=.52
write('parquet',wood,np.minimum(joint-.013,0)*.12+grain*.000008)
