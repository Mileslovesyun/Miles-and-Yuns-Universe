"""Gate D. Meter-scale massing only. Front = +Z in the viewer, -Y in Blender."""
import bpy, bmesh, os, math
from math import pi, sin, cos, sqrt
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
    'Limestone':'ebd9bc','Light stone':'f4e3c8','Tower stone':'dfccb4',
    'Plinth':'b7a899','Slate blue':'344c71','Iron':'384862','Door mass':'705044',
    'Glazing':'87c9ee','Ice':'719cbd','Snow':'e0ebfa','Approach':'c2b8b0',
    'Retaining stone':'968f94','Rock':'78798a'
}
materials={}
for title,hexcode in palette.items():
    m=bpy.data.materials.new(title)
    m.diffuse_color=tuple((int(hexcode[i:i+2],16)/255)**2.2 for i in (0,2,4))+(0.52 if title=='Glazing' else 1,)
    m.roughness=.82
    if title=='Glazing':
        m.surface_render_method='BLENDED'
        m.roughness=.15
        # Export the same transparent material contract for standalone GLB viewers.
        m.use_nodes=True
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=m.diffuse_color
        shader.inputs['Alpha'].default_value=.52
        shader.inputs['Roughness'].default_value=.15
    materials[title]=m
def section(name):
    global group
    group=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(group)
def mesh(name,mat,verts,faces,smooth=False):
    data=bpy.data.meshes.new(name)
    data.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    assert not data.validate(),name
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(data)
    bm.free()
    if smooth:
        for poly in data.polygons:poly.use_smooth=True
    obj=bpy.data.objects.new(name,data)
    group.objects.link(obj)
    data.materials.append(materials[mat])
    return obj
def loft(name,mat,rings,cap=True,smooth=False,closed=True):
    n=len(rings[0])
    faces=[]
    for i in range(len(rings)-1):
        for j in range(n if closed else n-1):
            a=i*n+j;b=i*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
    if cap:faces.extend([tuple(range(n)),tuple(range(n*(len(rings)-1),n*len(rings)))])
    return mesh(name,mat,[v for row in rings for v in row],faces,smooth)
def box(name,mat,x,z,w,d,b,t):
    return loft(name,mat,[[(x+u*w/2,y,z+v*d/2) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for y in (b,t)])
def turn(name,mat,x,z,profile,n=48,cap=True,smooth=False,rx=1,rz=1):
    return loft(name,mat,[[(x+rx*r*sin(2*pi*j/n),y,z+rz*r*cos(2*pi*j/n)) for j in range(n)] for y,r in profile],cap,smooth)
def sliceform(name,mat,x,z,d,profile,side=False):
    def pt(u,y,v):
        return (x+v,y,z-u) if side else (x+u,y,z+v)
    loft(name,mat,[[pt(u,y,v) for u,y in profile] for v in (-d/2,d/2)])
def ridge(name,x,z,w,d,h,top,side=False,over=.36,bottom=0,stone='Limestone'):
    # A single solid stone envelope with a swept eave and an independent slate cap.
    a=w/2
    cross=[(-a,h-.075),(-.74*a,h+(top-h)*.17),(0,top),(.74*a,h+(top-h)*.17),(a,h-.075)]
    sliceform(name,stone,x,z,d,[(-a,bottom),(a,bottom)]+list(reversed(cross)),side)
    line=[(-a-over,h-.21)]+cross+[(a+over,h-.21)]
    sliceform(name+' • slate','Slate blue',x,z,d+over*2,line+[(u,y+.21) for u,y in reversed(line)],side)
def arch(name,x,z,span,spring,top,depth):
    radius=span/2
    outline=[(-radius,top),(radius,top)]
    outline.extend((radius*cos(j*pi/24),spring+radius*sin(j*pi/24)) for j in range(25))
    sliceform(name,'Light stone',x,z,depth,outline)
def rod(name,a,b,r=.042,mat='Iron'):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()*r
    v=axis.cross(u)
    loft(name,mat,[[tuple(p+u*cos(j*pi/3)+v*sin(j*pi/3)) for j in range(6)] for p in [a,b]])

section('01 • Connected wings')
ridge('North hall',1,-3.65,10.5,16.2,10.7,15.35,True)
ridge('West residence',-5.3,.3,11,8.4,9.95,14.55,True,stone='Tower stone')
ridge('Main gable',0,1.2,6.4,12.4,12.1,18.39,over=.46,stone='Light stone')
ridge('Garden gallery',6.75,-.1,10,8.9,10.5,15,True)
ridge('East crosswing',13.2,-2.85,7.6,11.7,10.3,14.55)
ridge('East gable',15.2,-1.55,6.75,5.85,10.14,14.42,True,stone='Light stone')
ridge('Rear gable',1.2,-8.05,7.3,8.05,11.65,17.9)
turn('North bay','Light stone',1.2,-11,[(0,2.95),(4,2.95)],12)
turn('North balcony slab','Plinth',1.2,-11,[(4,3.18),(4.32,3.18)],12)
# Projected masses are floor extents only. Ornamental balcony work belongs to E.
turn('Garden bay','Light stone',5.38,4.91,[(0,2.26),(8.82,2.26)],8,rx=1.11,rz=1.29)
for level in [4.15,8.8]:
    turn('Bay balcony slab','Plinth',5.38,4.91,[(level-.25,2.48),(level,2.48)],8,rx=1.13,rz=1.35)
    box('Gable balcony slab','Plinth',0,7.87,4.64 if level>5 else 3.35,1.1,level-.25,level)
box('Main chimney','Tower stone',3.95,.25,1.18,1.32,10,18.2)
box('North chimney','Tower stone',-4.9,-6.4,.94,1,10,17.6)

section('02 • West spire')
turn('West round tower','Tower stone',-9.65,4.6,[(0,2.55),(1.2,2.55),(1.48,2.38),(12.65,2.38),(13.1,2.62),(15,2.62),(15.24,2.85)])
turn('Spire','Slate blue',-9.65,4.6,[(15.24,2.92),(15.54,2.84),(16.22,2.29),(17.55,1.76),(21,.76),(24.15,.045)])
turn('West balcony slab','Plinth',-9.65,6.68,[(7.92,1.66),(8.19,1.66)],24,rz=.8)

section('03 • Glass rotunda')
turn('Rotunda','Light stone',10.3,4.4,[(0,2.93),(.68,2.93),(.95,2.79),(14.36,2.79),(14.95,3.14),(15.32,3.14)])
turn('East balcony slab','Plinth',10.3,6.81,[(6,1.56),(6.25,1.56)],24,rz=.82)
def glazed(name,cx,cz,levels,n):
    # Full rings keep the roof watertight. Clip individual panes and struts
    # inside the rotunda at the conservatory junction.
    def ring(y,r):
        return [(cx+r*sin(2*pi*i/n),y,cz+r*cos(2*pi*i/n)) for i in range(n)]
    rows=[ring(y,r) for y,r in levels]
    def inside(pt):
        return name=='Conservatory' and math.hypot(pt[0]-10.3,pt[2]-4.4)<2.78
    faces=[]
    for i,(row1,row2) in enumerate(zip(rows,rows[1:])):
        for j,(a,b) in enumerate(zip(row1,row2)):
            k=(j+1)%n
            if not all(inside(v) for v in [a,b,row1[k],row2[k]]):
                u=i*n+j;v=i*n+k
                faces.append((u,v,v+n,u+n))
            if j%2==0 and not (inside(a) and inside(b)):rod(name+' mullion',a,b,.04)
    mesh(name+' glass','Glazing',[v for row in rows for v in row],faces,True)
    for i in ([0,1,len(rows)-1] if name=='Conservatory' else [0,len(rows)//2,len(rows)-1]):
        row=rows[i]
        for j,a in enumerate(row):
            b=row[(j+1)%n]
            if not (inside(a) and inside(b)):rod(name+' rim',a,b,.053)
dome=[(15.32+5.82*sin(i*pi/26),3.04*cos(i*pi/26)) for i in range(13)]
glazed('Dome',10.3,4.4,dome,32)
turn('Crown cap','Slate blue',10.3,4.4,[(dome[-1][0]-.04,.4),(21.2,.29),(21.48,.105)])
section('04 • Glazed conservatory')
turn('Pavilion base','Plinth',16.6,4.5,[(0,4.64),(.32,4.64)],32)
glazed('Conservatory',16.6,4.5,[(.32,4.51),(3.98,4.51),(4.72,3.73),(5.52,2.68),(6.1,1.65)],32)
# The conservatory lantern has a glazed top, too.
turn('Skylight','Glazing',16.6,4.5,[(6.1,1.65),(6.16,1.62)],32)
section('05 • Porch')
box('Door allowance','Door mass',-5,5.855,2.42,.17,0,3.42)
for s in [-1,1]:
    for z in [6.21,11.17]:
        box('Portico pier','Light stone',-5+s*2.18,z,.74,.76,0,3.86)
    box('Arcade side mass','Light stone',-5+s*2.18,8.68,.74,5.76,3.57,4.04)
arch('Porch passage',-5,11.17,3.62,2.09,4.1,.76)
ridge('Entry gable',-5,8.655,5.1,5.79,4.14,5.82,over=.33,bottom=4.02)
section('06 • Terraces')
box('Upper escarpment','Rock',3,-.5,40,29,-25.3,-.81)
box('Terrace edge','Retaining stone',3,-.5,40,29,-.81,-.19)
box('Upper terrace','Snow',3,-.5,40,29,-.19,0)
box('Lower escarpment','Rock',3,25,40,22,-25.3,-5.37)
box('Pond terrace','Snow',3,25,40,22,-5.37,-5)
box('Processional route','Approach',-5,31,4.4,10,-5,-4.976)
box('Porch landing','Approach',-5,10,4.2,8,0,.025)
for i in range(2):
    for j in range(14):
        depth=5/14
        box('Stair mass','Light stone',-5,14+7*i+(j+.5)*depth,4.35,depth,-5.05,-2.5*i-j*depth*.5)
box('Landing','Light stone',-5,20,4.35,2,-5.05,-2.5)
for sign in [-1,1]:
    for i in range(2):
        sliceform('Stair cheek','Limestone',-5+sign*2.33,16.5+i*7,.49,
          [(-2.5,-5.04),(2.5,-5.04),(2.5,.48-2.5*i),(-2.5,-2.02-2.5*i)],True)
    box('Landing cheek','Limestone',-5+sign*2.33,20,.49,2,-5,-2.02)
turn('Pond footprint','Ice',10.2,23.8,[(-5,1),(-4.949,1)],72,rx=7.9,rz=6.2)

# Consolidate purely structural glazing bars by group for the browser.
for coll in bpy.data.collections:
    for keyword in ['mullion','rim','Stair mass','Stair cheek']:
        objs=[o for o in coll.objects if keyword in o.name]
        if len(objs)<2:continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.join()
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/blender/moonpine-D.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/castle/moonpine-D.glb'),export_format='GLB',export_yup=True)
