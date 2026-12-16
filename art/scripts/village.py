"""Blender authoring in metres. Coordinates in the facade frame: right, up, out."""
import bpy, math, os, sys, json
from mathutils import Vector, Matrix
from math import sin,cos,pi
bpy.ops.wm.read_factory_settings(use_empty=True)
stage=int(sys.argv[-1])
palette=dict(plaster='f5cb94',stone='998685',wood='59302b',oak='994e2e',roof='31435e',snow='e4edff',brick='994a39',glass='ffb953',cream='fff0bf',red='9d2631',pine='195442',gold='ffc164',iron='243049',bread='e49442',green='387667')
parts={}
root=Matrix.Identity(4)
house=0
palette.update(amber="ff9535",dim="e97227",spruce="124537",tip="356555",light="fff7b0",ribbon="b21f34",sky="7593ae")
frame=Matrix.Identity(4)
def surface(k,verts,faces):
    if k=='plaster': k+='.'+str(house)
    if k=='glass' and stage>=5:
        x,y,z=verts[0]
        if y>3:k=['amber','dim','glass'][(round(x)+house)%3]
    v,f=parts.setdefault(k,([],[]))
    n=len(v)
    for p in verts:
        x,y,z=root@(frame@Vector(p))
        v.append((x,-z,y))
    f.extend(tuple(n+j for j in face) for face in faces)
def prism(k,points,z,d):
    n=len(points)
    surface(k,[(x,y,z+t) for t in [-d/2,d/2] for x,y in points],
        [tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)])
def box(k,x,y,z,w,h,d,a=0):
    prism(k,[(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)) for u,v in
        [(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)]],z,d)
def beam(k,x,y,X,Y,z,t,d):
    box(k,(x+X)/2,(y+Y)/2,z,math.hypot(X-x,Y-y)+.04,t,d,math.atan2(Y-y,X-x))
def home(i,w,d,h,r,hip):
    global frame
    b=w/2;f=d/2
    palette.setdefault('plaster.'+str(house),palette['plaster'])
    box('stone',0,.29,0,w+.15,.58,d+.15)
    box('plaster',0,(h+.5)/2,0,w,h-.5,d)
    box('wood',0,3,0,w+.36,.32,d+.36)
    box('wood',0,h-.12,0,w+.38,.24,d+.38)
    inset=2 if hip else 0
    if not hip:prism('plaster',[(-b,h),(b,h),(0,h+r)],0,d)
    for k,off in [('roof',0),('snow',.19)]:
        if k=='snow' and stage<6:continue
        e=b+.52;g=f+.6;y=h-.23+off
        pts=[(-e,y,g),(e,y,g),(e,y,-g),(-e,y,-g),(0,h+r+off,g-inset),(0,h+r+off,-g+inset)]
        faces=[(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)]
        edge=[0,1,2,3] if hip else [0,4,1,2,5,3]
        if not hip:faces=[faces[1],faces[3]]
        surface(k,pts+[(x,y-.21,z) for x,y,z in pts],faces+[tuple(j+6 for j in reversed(face)) for face in faces]+[(a,a+6,c+6,c) for a,c in zip(edge,edge[1:]+edge[:1])])
    cx=b*.52*(-1 if i%2 else 1)
    box('brick',cx,h+r*.57+.36,-1.6,.86,r*.91+.72,.95)
    box('wood',cx,h+r*1.02+.72,-1.6,1.12,.23,1.2)
    for side in range(4):
        half,front=(b,f) if side%2==0 else (f,b)
        frame=Matrix.Rotation(side*pi/2,4,'Y') @ Matrix.Translation((0,0,front))
        for sign in [-1,1]:
            box('wood',sign*(half-.09),h/2,0,.24,h,.26)
        if side==0 and hip and stage>=5:
            restore=frame
            frame=frame@Matrix.Translation((0,.14,.68))
            for xp in [-1.45,1.45]:
                box('plaster',xp,h+.42,-.98,1.72,1.16,1.96)
                prism('wood',[(xp-.99,h+.96),(xp+.99,h+.96),(xp,h+1.84)],-.98,2.35)
                for s in [-1,1]:beam('snow',xp,h+1.91,xp+s*1.04,h+1.01,-.98,.14,2.42)
                window(xp,h+.49,.83,.73)
            frame=restore
        if stage>=5:facade(i,side,half,h,r,hip)
    frame=Matrix.Identity(4)

def finish(name):
    for k,(v,f) in parts.items():
        mesh=bpy.data.meshes.new(k)
        mesh.from_pydata(v,[],f)
        assert not mesh.validate(),k
        ob=bpy.data.objects.new(k,mesh)
        bpy.context.collection.objects.link(ob)
        mat=bpy.data.materials.get(k) or bpy.data.materials.new(k)
        mat.diffuse_color=tuple((int(palette[k][i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
        mat.roughness=.82
        mesh.materials.append(mat)
        uv=mesh.uv_layers.new(name='Metres')
        for face in mesh.polygons:
            axis=max(range(3),key=lambda i:abs(face.normal[i]))
            for li in face.loop_indices:
                x,y,z=v[mesh.loops[li].vertex_index]
                uv.data[li].uv=((x if axis!=0 else y)/2,(z if axis!=2 else y)/2)
    path=os.path.abspath('art/blender/'+name+'.glb')
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True)
    if stage==8:bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/blender/'+name+'.blend'))

def window(x,y,w,h,shop=False):
    box('wood',x,y,.095,w+.28,h+.24,.23)
    box('glass',x,y,.218,w,h,.035)
    box('oak',x,y-h/2-.12,.2,w+.45,.15,.45)
    box('wood',x,y+h/2+.14,.16,w+.4,.14,.36)
    if stage>=6:trim(x,y,w,h,shop)

def facade(i,side,b,h,r,hip):
    mid=(h+3)/2
    front=side==0
    for s in [-1,1]:
        box('wood',s*b*.34,mid,.07,.18,h-3,.22)
        beam('wood',s*(b-.17),3.22,s*(b-1.03),h-.17,.09,.16,.15)
        if front:
            window(s*b*.57,1.57,b*.55,1.58,True)
            box('wood',s*1.12,1.5,.14,.24,3,.32)
    if front:
        box('wood',0,1.29,.13,1.77,2.58,.34)
        box('oak',0,1.2,.32,1.43,2.4,.06)
        box('stone',0,.11,.42,2.1,.22,.83)
        box('stone',0,.23,.34,1.95,.14,.58)
        box('wood',0,2.76,.51,2.68,.18,1.29)
    else:
        for j in [-1,0,1]:window(j*b*.62,1.58,1.22,1.43)
    for j in [-1,0,1]:
        window(j*b*.62,mid,1.05 if i%2 else 1.29,min(1.44,h-3.94))
    if side%2==0 and not hip:
        for s in [-1,1]:
            beam('wood',0,h+r-.16,s*b,h-.05,.085,.21,.2)
            beam('wood',s*b*.67,h,s*1.08,h+r*.64,.08,.16,.17)
        window(0,h+r*.32,1.35,1.5)
    if stage>=6:details(i,side,b,h,r,hip)

def oval(k,x,y,z,rx,ry,d,n=12):
    prism(k,[(x+rx*cos(j*2*pi/n),y+ry*sin(j*2*pi/n)) for j in range(n)],z,d)

def trim(x,y,w,h,shop):
    for s in [-1,1]:
        box('oak',x+s*w/2,y,.25,.09,h,.12)
        box('oak',x,y+s*h/2,.25,w,.085,.12)
        if not shop:
            p=x+s*(w/2+.34)
            box('green',p,y,.13,.4,h+.08,.1)
            for t in [-1,1]:box('iron',p,y+t*h*.31,.2,.42,.06,.05)
    for j in ([-.33,-.16,0,.16,.33] if shop else [0]):
        box('wood',x+j*w,y,.34,.05,h,.16)
    box('wood',x,y+h*.14,.26,w,.06,.11)
    box('snow',x,y-h/2-.025,.29,w+.41,.08,.32)

def details(i,side,b,h,r,hip):
    if side%2==0 and not hip:
        box('wood',0,h+r*.64,.08,b*.72,.17,.21)
        box('wood',0,h+r*.79,.08,.16,r*.34,.21)
    if side:return
    for j in range(7):box('red' if i%2 else 'green',(j-3)*.19,1.16,.36,.178,2.26,.07)
    for y in [.26,1.08,2.14]:box('oak',0,y,.41,1.38,.11,.08)
    oval('gold',.46,1,.48,.07,.07,.11)
    for j in range(18):
        a=j*pi/9
        oval('pine',.32*cos(a),1.62+.32*sin(a),.49,.105,.11,.09,7)
        if j%3==0:oval('red',.32*cos(a),1.62+.32*sin(a),.56,.055,.055,.055)
    box('snow',0,2.9,.54,2.72,.13,1.3)
    for s in [-1,1]:
        for j in range(3):
            box('wood',s*.99,2.55-j*.1,.64-.15*j,.14,.14,.64-j*.15)
        x=s*b*.57
        box('pine',x,.66,.43,b*.58,.18,.22)
        for j in range(9):
            oval('red' if j%2 else 'gold',x+(j-4)*b*.06,.63,.57,.054,.054,.06,8)
        if i==0:
            for j in range(6):
                u=x+(j-2.5)*.44
                oval('bread',u,.88,.30,.16+.02*(j%2),.094+.025*(j%3),.16)
                for t in [-1,0,1]:box('cream',u+t*.07,.92,.385,.016,.078,.02,-.46)
    if i in [3,6,9]:
        box('wood',0,3.12,.52,b*1.63,.21,1.12)
        box('oak',0,4,1,b*1.65,.12,.15)
        for j in range(-15,16):box('wood',j*b*.053,3.6,1,.085,.84,.11)
    if i in [1,2,4,7,8,10]:
        for s in [-1,1]:
            for j in range(11):
                x=s*b*.57+(j-5)*b*.053
                box(('red' if i%2 else 'green') if j%2 else 'cream',x,2.58,.48,b*.053,.16,.88)
                box(('red' if i%2 else 'green') if j%2 else 'cream',x,2.45,.89,b*.053,.2,.08)
    if i==5:
        oval('wood',0,h+r*.33,.39,1.16,1.16,.23,32)
        oval('cream',0,h+r*.33,.52,1.04,1.04,.08,32)
        for j in range(12):
            a=j*pi/6
            box('iron',.87*cos(a),h+r*.33+.87*sin(a),.58,.17,.05,.055,a)
        beam('iron',0,h+r*.33,.52,h+r*.33+.51,.62,.065,.06)
        beam('iron',0,h+r*.33,-.42,h+r*.33+.14,.63,.085,.06)
