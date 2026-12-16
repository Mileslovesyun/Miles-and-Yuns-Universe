exec(compile(open('art/scripts/village.py').read(),'village.py','exec'))
exec(compile(open('art/scripts/finishes.py').read(),'finishes.py','exec'))
import random
rng=random.Random(158)
def stall(i):
    box('oak',0,1.05,-1.38,4,2.1,.16)
    box('wood',0,.51,1.16,4,1,.52)
    for s in [-1,1]:
        box('oak',1.91*s,.49,0,.15,.96,2.72)
        for j in [-1,1]:box('wood',s*1.91,1.1,j*1.35,.17,2.2,.19)
    for k,y in [('red' if i%2 else 'pine',0),('snow',.13)]:
        if k=='snow' and stage<6:continue
        global frame
        frame=Matrix.Rotation(pi/2,4,'Y')
        for s in [-1,1]:beam(k,0,3.4+y,s*1.85,2.08+y,0,.155,4.58)
        frame=Matrix.Identity(4)
    if stage<5:return
    box('oak',0,1.04,1.2,4.2,.11,.66)
    box('oak',0,2,1.61,4.51,.29,.21)
    for y in [.9,1.44,1.96]:box('wood',0,y,-1.12,3.75,.09,.52)
    for j in range(18):box('oak',(j-8.5)*.218,.52,1.435,.2,.92,.05)
    if stage<6:return
    for x in [-1.6,1.6]:
        box('iron',x,1.84,1.31,.05,.62,.05)
        box('light',x,1.61,1.31,.23,.32,.23)
        for y in [1.41,1.81]:box('iron',x,y,1.31,.31,.08,.31)
    for j in range(23):
        x=(j-11)*.19
        box('pine',x,1.93+.06*cos(x*5),1.77,.23,.17,.19,rng.uniform(-.45,.45))
        oval('light',x,1.82+.06*cos(x*5),1.86,.036,.036,.06,7)
    merchandise(i)
def tree():
    global frame
    box('wood',0,3,0,.58,6,.58)
    for row in range(16):
        y=1.33+row*.70
        r=(4.21-row*.244)
        n=43-row*2
        for j in range(n):
            a=(j+.3*row)*2*pi/n
            frame=Matrix.Rotation(a,4,'Y')
            length=r*rng.uniform(.87,1.02)
            height=y+rng.uniform(-.14,.14)
            span=length*pi/n*1.62
            for m in range(1 if stage<5 else 4):
                u=0 if m==0 else (m-2)*span*.61
                z=length*(1 if m==0 else rng.uniform(.82,1.07))
                w=span if m==0 else span*.46
                v=height+(.05 if m==0 else rng.uniform(-.24,.19))
                k=rng.choice(['pine','spruce','tip'])
                pts=[(0,y+min(1.57,r*1.35),0),(u-w,v+.16,z*.74),(u,v,z),(u+w,v+.16,z*.74),(u,v+.42,z*.69),(u,v-.14,z*.68)]
                faces=[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]
                surface(k,pts,faces+[tuple(5 if p==4 else p for p in reversed(face)) for face in faces])
                if stage>=6 and rng.random()<.16:
                    surface('snow',[(x,Y+.042,Z) for x,Y,Z in pts],faces)
            if stage>=6:
                if j%3==0:
                    oval(rng.choice(['red','gold','cream']),0,height-.13,length,.143,.157,.215,10)
                    box('gold',0,height+.032,length,.072,.06,.072)
                if row%3==1 and j%6==row%6:
                    bow(0,height+.1,length+.08,.55 if row<9 else .34)
                for t in [-1,1]:
                    oval('light',t*span*.44,y+.08+.17*sin(a*5+row),r*.99,.05,.05,.07,7)
    frame=Matrix.Identity(4)
    if stage>=6:
        box("gold",0,12.69,0,.09,1.38,.09)
        for angle in [0,pi/2]:
            frame=Matrix.Rotation(angle,4,'Y')
            prism('light',[(.77*sin(-j*pi/5)*(1 if j%2==0 else .43),13.48+.77*cos(j*pi/5)*(1 if j%2==0 else .43)) for j in range(10)],0,.09)
        for j in range(25):
            frame=Matrix.Rotation(2*pi*(j//5)/5+(j%5)*.21,4,'Y')
            dist=3.92 if j%2 else 3.44
            w=rng.uniform(.36,.75);h=rng.uniform(.28,.67)
            box(rng.choice(['red','green','sky','cream']),0,h/2,dist,w,h,.47)
            box('gold',0,h/2,dist,.072,h+.02,.49)
            box('gold',0,h*.68,dist,w+.01,.064,.49)
    frame=Matrix.Identity(4)

for house,(x,z,w,d,h,r,t,c,hip) in enumerate(json.load(open('art/houses.json'))):
    root=Matrix.Translation((x,0,z))@Matrix.Rotation(t*pi/2,4,'Y')
    palette['plaster.'+str(house)]=c[1:]
    home(house,w,d,h,r,hip)
    if stage>=6:
        frame=Matrix.Translation((0,0,d/2))
        finish_house(house,w/2,h,r,hip)
        frame=Matrix.Identity(4)
for j in range(8):
    s=1 if j<4 else -1
    root=Matrix.Translation((15*s,0,-9+6*(j%4)))@Matrix.Rotation(-s*pi/2,4,'Y')
    stall(j)
root=Matrix.Translation((0,.33,0))
tree()
finish('square')
