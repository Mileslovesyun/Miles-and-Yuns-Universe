"""Original meter-based seamless surface tiles. Uses NumPy and Pillow."""
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
root=Path('public/assets/village')
rng=np.random.default_rng(73)
def save(name,a):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).convert('RGB').save(root/(name+'.jpg'),quality=91)
def noise(x,y):
    a=rng.normal(0,1,(y,x)).astype('float32')
    return np.array(Image.fromarray(np.tile(a,(3,3))).resize((1536,1536),Image.Resampling.BICUBIC))[512:1024,512:1024]
def masonry(name,rows,cols,rad):
    im=Image.new('L',(512,512),95)
    draw=ImageDraw.Draw(im)
    for j in range(rows):
        y=512*j/rows; x=-256/cols*(j%2)
        for i in range(cols):
            val=int(rng.integers(171,246))
            for ofs in [-512,0,512]:
                draw.rounded_rectangle((x+ofs+1,y+1,x+ofs+512/cols-2,y+512/rows-2),radius=rad,fill=val)
            x+=512/cols
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(1.25)))+noise(190,190)*11+noise(17,17)*6
    save(name,a)
    dx,dy=np.gradient(np.asarray(im.filter(ImageFilter.GaussianBlur(2.2))).astype(float))
    n=np.stack([-dy,dx,np.ones_like(dx)*19],axis=2)
    save(name+'-normal',127+127*n/np.linalg.norm(n,axis=2,keepdims=True))
masonry('stone',7,4,4)
masonry('cobble',14,10,7)
save('pinewood',212+noise(9,160)*25+noise(35,340)*9+noise(8,28)*9)
save('lime',230+noise(15,15)*6+noise(160,160)*10+noise(500,500)*6)
