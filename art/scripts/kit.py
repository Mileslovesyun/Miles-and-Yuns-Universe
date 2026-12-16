"""Original Gate B silhouette kit. Run from project root with Blender."""
import bpy, os, math
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)

# Author in metres, Z up. Front faces negative Y.
def shape(name, v, faces):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(v, [], faces)
    mesh.validate()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj

base = [(-.5,-.5,0),(.5,-.5,0),(.5,.5,0),(-.5,.5,0)]
for key, inset in [('Gable',0), ('Hip',.28)]:
    shape(key, base+[(0,inset-.5,1),(0,.5-inset,1)],
          [(3,2,1,0),(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)])
shape('Block',base+[(x,y,1) for x,y,z in base],
      [(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)])

def lathe(name,profile,n):
    verts,faces=[],[]
    for j,(r,h) in enumerate(profile):
        for k in range(n):
            a = math.tau*k/n + j*.035
            verts.append((r*math.cos(a), r*math.sin(a),h))
            if j:
                i=(j-1)*n+k
                t=(j-1)*n+(k+1)%n
                faces.append((i,t,t+n,i+n))
    faces.extend([tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))])
    shape(name,verts,faces)
lathe('Fir',[(.07,0),(.07,.1),(.5,.1),(.29,.34),(.405,.31),(.19,.57),(.29,.53),(.108,.76),(.175,.725),(.002,1)],12)
lathe('Disc',[(.5,0),(.5,1)],48)
lathe('Scale',[(.12,0),(.16,.7),(.2,1.4),(.08,1.47),(.126,1.59),(.09,1.7),(.03,1.72)],10)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/blender/kit.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.abspath('public/assets/kit.glb'),export_format='GLB',export_yup=True)
