"""Original Yun and Miles scale studies. Run with Blender 4.3 from phase-ii.

Author in metres, Z up, feet on Z=0, front faces -Y. Outputs stay in ignored
.local-data because they follow the private approved illustration.
"""
import math
import os
from mathutils import Vector

import bpy
import bmesh

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, '.local-data', 'characters')
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, color, roughness=0.55, specular=0.35):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Roughness'].default_value = roughness
    if 'Specular IOR Level' in bsdf.inputs:
        bsdf.inputs['Specular IOR Level'].default_value = specular
    elif 'Specular' in bsdf.inputs:
        bsdf.inputs['Specular'].default_value = specular
    return material


SKIN = mat('Skin', (0.93, 0.70, 0.58), 0.48)
SKIN_SHADOW = mat('SkinShadow', (0.86, 0.58, 0.48), 0.5)
YUN_HAIR = mat('YunHair', (0.38, 0.14, 0.08), 0.42)
MILES_HAIR = mat('MilesHair', (0.065, 0.024, 0.016), 0.4)
PINK = mat('Dress', (0.86, 0.42, 0.55), 0.58)
PINK_BAND = mat('Headband', (0.93, 0.58, 0.68), 0.45)
WHITE = mat('White', (0.95, 0.94, 0.91), 0.5)
IVORY = mat('Shirt', (0.90, 0.88, 0.82), 0.56)
DENIM = mat('Denim', (0.08, 0.13, 0.24), 0.62)
BELT = mat('Belt', (0.08, 0.10, 0.16), 0.4)
GOLD = mat('Buckle', (0.78, 0.60, 0.24), 0.28, 0.7)
RED = mat('YunShoe', (0.62, 0.08, 0.10), 0.32, 0.55)
BROWN = mat('MilesShoe', (0.28, 0.14, 0.09), 0.45)
SOLE = mat('Sole', (0.08, 0.06, 0.05), 0.7)
EYE_WHITE = mat('EyeWhite', (0.97, 0.96, 0.94), 0.25)
IRIS = mat('Iris', (0.28, 0.14, 0.10), 0.22)
PUPIL = mat('Pupil', (0.05, 0.03, 0.03), 0.18)
MOUTH = mat('Mouth', (0.62, 0.28, 0.30), 0.4)
BROW = mat('Brow', (0.22, 0.10, 0.08), 0.5)


def link(obj, collection):
    collection.objects.link(obj)
    return obj


def shade(obj):
    mesh = obj.data
    if hasattr(mesh, 'polygons'):
        for poly in mesh.polygons:
            poly.use_smooth = True
    return obj


def assign(obj, material):
    obj.data.materials.clear()
    obj.data.materials.append(material)
    return obj


def empty(name, collection, location=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    obj.location = location
    return link(obj, collection)


def sphere(name, collection, material, loc, scale, segments=32, rings=16):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=rings, radius=1)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.scale = scale
    assign(shade(obj), material)
    return link(obj, collection)


def cube(name, collection, material, loc, scale, rot=(0, 0, 0)):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.scale = scale
    obj.rotation_euler = rot
    assign(shade(obj), material)
    return link(obj, collection)


def parent_all(root, collection):
    for obj in list(collection.objects):
        if obj != root and obj.parent is None:
            obj.parent = root


def form(c, name, material, sections, folds=0):
    """Closed horizontal sections in mm: height, centre x/y, half width/depth."""
    n = 96 if folds else 24
    verts, faces = [], [tuple(reversed(range(n)))]
    for z, x, y, w, d in sections:
        for i in range(n):
            a = math.tau * i / n
            r = 1 + .052 * math.cos(folds * a) if folds else 1
            verts.append(((x + w*r*math.cos(a))/1000, (y + d*r*math.sin(a))/1000, z/1000))
        start = len(verts) - n
        if start:
            for i in range(n):
                p, q = start+i, start+(i+1)%n
                faces.append((p-n, q-n, q, p))
    faces.append(tuple(range(start, start+n)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = link(bpy.data.objects.new(name, mesh), c)
    assign(shade(obj), material)
    mod = obj.modifiers.new('Soften sections', 'SUBSURF')
    mod.levels = mod.render_levels = 1 if folds else 2
    return obj


def oval(c, name, material, x, y, z, w, d, h, tilt=0, turn=0):
    obj = sphere(name, c, material, (x/1000, y/1000, z/1000), (w/1000, d/1000, h/1000))
    obj.rotation_euler = (0, tilt, turn)


def portrait(c, yun):
    z = 1486 if yun else 1618
    hair = YUN_HAIR if yun else MILES_HAIR
    def lock(name, rows, material=hair):
        form(c, name, material, [(z+h, *section) for h, *section in rows])

    lock('face', [(-124 if yun else -132,0,-38,15,20),(-116,0,-35,45 if yun else 34,52),
                  (-78,0,-14,86 if yun else 78,90),
                  (-40,0,-5,107,108),(10,0,0,112,112),(84,0,4,105,103),
                  (122,0,5,65,63),(132,0,5,15,15)], SKIN)
    lock('crown', [(-94 if yun else -75,0,62,70,43),(-42,0,60,119,82),
                   (29,0,42,133,103),(83,0,6,135,127),(137,0,4,97,99),
                   (156,0,0,35,44),(157,0,0,6,8)])
    for s in (-1, 1):
        oval(c,'ear',SKIN,s*108,0,z-19,20,15,32)
        h = 20 if yun else 17
        for name, matl, x, y, dz, w, d, height in [
            ('eye',EYE_WHITE,44,-99,-14,26,9,h),('iris',IRIS,43,-106,-14,16,5,h-1),
            ('pupil',PUPIL,43,-110,-13,11,3,h-5),('lash',PUPIL,45,-101,h-18,26,5,4)]:
            oval(c,name,matl,s*x,y,z+dz,w,d,height,0,s*.39)
        oval(c,'glint',WHITE,s*43-4,-114-s*2,z-7,3,2,3)
        oval(c,'brow',hair,s*44,-100,z+20,32,5,5 if yun else 9,s*.16,s*.41)
        lock('temple', [(-69 if yun else -40,s*102,-37,2,3),(5,s*111,-35,17,27),
                        (68,s*104,-26,36,63),(120,s*75,-11,30,57),(140,s*51,0,10,12)])
        if yun:
            lock('bob', [(-110,s*81,21,10,17),(-92,s*104,23,60,91),
                         (-61,s*133,19,47,87),(-15,s*112,20,31,83),
                         (74,s*104,16,37,73),(115,s*77,8,21,38)])
            lock('flick', [(-95,s*102,-32,5,6),(-72,s*133,-45,42,34),
                           (-50,s*158,-31,27,27),(-20,s*177,-10,2,2)])
    oval(c,'nose',SKIN,0,-110,z-42,13,12,9)
    # Rotate the section axis to trace the smile and swept hair across the face.
    def across(name, material, rows):
        obj = form(c,name,material,[(x,-h,y,w,d) for x,h,y,w,d in rows])
        obj.rotation_euler.y = math.pi/2
        obj.location.z = z/1000

    across('smile',MOUTH,[(37*t,-75+11*t*t+2*t,-102+5*t*t,
                           1+(1-t*t)*(5 if yun else 2),5) for t in (i/8 for i in range(-8,9))])
    lock('sweep', [(31 if yun else 40,-89,-81,2,2),(45,-57,-98,40,20),
                   (67,-30,-100,72,32),(106,7,-87,70,42),(139,29,-48,40,44),(148,41,-30,5,5)])
    if yun:
        # Arch over the crown, not a horizontal ring through the bangs.
        for s in (-1,1):
            lock('band', [(25,s*130,-36,5,10),(82,s*125,-41,8,14),
                          (139,s*80,-41,13,15),(156,s*43,-41,17,15),
                          (161,s*17,-41,24,14),(164,s*12,-41,21,10)], PINK_BAND)
    else:
        across('quiff',hair,[(-159,118,-53,1,2),(-138,90,-55,12,23),
                             (-94,95,-61,32,53),(-43,150,-48,41,61),
                             (22,139,-32,44,56),(76,98,-21,13,24)])
        across('crest',hair,[(-110,178,-53,1,2),(-94,153,-66,9,20),
                             (-41,165,-51,23,37),(9,154,-29,24,30),(39,139,-17,4,5)])


def limb(c, s, yun):
    def part(name, material, rows):
        form(c, name, material, [(z,s*x,y,w,d) for z,x,y,w,d in rows])
    if yun:
        part('leg',SKIN,[(48,61,0,26,31),(135,61,0,22,26),(320,68,14,45,48),
                         (447,69,-4,39,43),(525,69,-4,45,49),(688,65,6,68,74),(910,63,0,65,76)])
        part('sleeve',PINK,[(911,207,-32,39,43),(960,201,-24,66,65),(1020,186,-9,54,55),
                           (1110,163,0,41,48),(1285,130,0,53,66),(1314,112,0,38,43),(1321,103,0,9,13)])
        part('ruffle',WHITE,[(887,213,-37,39,43),(897,212,-36,60,60),(930,206,-32,59,60),(937,204,-31,44,46)])
        wrist, cuff = 282, 213
    else:
        part('trousers',DENIM,[(102,98,0,60,67),(170,97,0,52,62),(352,93,6,59,66),
                             (465,89,-13,58,63),(510,87,-17,64,68),(574,85,-9,59,66),
                             (790,76,5,77,88),(910,67,0,73,78),(1010,61,0,62,76)])
        part('turnup',BELT,[(96,98,0,57,67),(98,98,0,67,76),(135,98,0,66,74),(138,98,0,58,68)])
        part('sleeve',IVORY,[(981,225,-33,47,55),(1030,225,-23,63,63),(1060,224,-11,50,59),
                            (1090,222,-6,62,68),(1190,208,4,55,61),(1350,173,0,72,82),
                            (1398,147,0,54,53),(1414,127,0,15,18)])
        part('roll',IVORY,[(949,226,-42,51,56),(955,226,-41,62,68),(1007,225,-30,65,68),(1014,225,-29,51,56)])
        wrist, cuff = 197, 226
    k = 1 if yun else 1.22
    part('arm and palm',SKIN,[(701,wrist,-105,14*k,21*k),(732,wrist,-99,21*k,33*k),
                             (759,wrist,-89,15*k,21*k),(840,(wrist+cuff)/2,-61,24*k,28*k),
                             (910 if yun else 961,cuff,-35,34*k,37*k),(934 if yun else 990,cuff,-30,32*k,36*k)])
    for i in range(4):
        oval(c,'finger',SKIN,s*(wrist-5),-128+i*14,694+abs(i-1)*5,10*k,9*k,26*k,s*.27)
    oval(c,'thumb',SKIN,s*(wrist-15),-125,724,10*k,12*k,23*k,s*.4)
    x = 61 if yun else 98
    shoe = RED if yun else BROWN
    w = 49 if yun else 65
    part('sole',SOLE,[(0,x,-44,w-4,98),(0,x,-44,w,103),(20,x,-44,w,103),(24,x,-44,w-3,99)])
    oval(c,'toe',shoe,s*x,-48,40,w,101,32 if yun else 40)
    oval(c,'heel',shoe,s*x,6,63,w-6,53,50 if yun else 58)
    if yun:
        oval(c,'strap',RED,s*x,-41,80,40,11,12)


def build_character(yun):
    name = 'Yun' if yun else 'Miles'
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    root = empty(name,c)
    if yun:
        form(c,'bodice',PINK,[(1020,0,0,86,72),(1080,0,0,89,77),(1200,0,-10,128,103),
                             (1275,0,0,138,91),(1315,0,0,128,68),(1340,0,0,45,49)])
        heights = [610,616,631,650,678,696,707,714,747,925,1035,1040]
        rows = []
        for h in heights:
            width = 95+175*((1040-h)/430)**.82
            rows.append((h,0,0,width,width*.79))
        skirt = form(c,'dress',PINK,rows,16)
        skirt.data.materials.append(WHITE)
        for face in skirt.data.polygons:
            if len(face.vertices) == 4 and heights[min(face.vertices)//96] in (631,678,707):
                face.material_index = 1
        form(c,'belt',BELT,[(1014,0,0,111,88),(1016,0,0,114,91),(1054,0,0,102,86),(1056,0,0,99,82)])
        cube('buckle',c,GOLD,(0,-.091,1.035),(.038,.012,.039))
        cube('inset',c,BELT,(0,-.098,1.035),(.025,.004,.026))
        buttons = [(1108,-88),(1156,-101),(1204,-108),(1252,-97)]
    else:
        form(c,'hips',DENIM,[(844,0,0,105,52),(872,0,0,142,91),(1020,0,0,134,93)])
        form(c,'shirt',IVORY,[(874,0,0,148,111),(888,0,0,162,119),(955,0,-5,144,112),
                              (988,0,-6,159,120),(1022,0,0,141,109),(1090,0,0,145,108),
                              (1290,0,-4,182,126),(1370,0,0,188,103),(1414,0,0,150,79),(1455,0,0,51,55)])
        pocket = form(c,'pocket',IVORY,[(1184,0,0,6,3),(1200,0,0,42,8),
                                       (1274,0,0,43,9),(1276,0,0,42,8)])
        pocket.location = (.078,-.108,0)
        pocket.rotation_euler.z = .38
        buttons = [(951,-119),(1034,-114),(1121,-116),(1208,-125),(1295,-122),(1360,-105)]
    top = 1330 if yun else 1443
    form(c,'neck',SKIN,[(top-28,0,0,52,50),(top+40,0,0,37,39),(top+106,0,0,52,51)])
    for s in (-1,1):
        limb(c,s,yun)
        form(c,'collar',WHITE,[(top-55,s*63,-88,4,5),(top-30,s*57,-79,54,17),
                              (top+8,s*48,-51,44,22),(top+27,s*39,-29,12,12)])
    for h,y in buttons:
        oval(c,'button',BROWN,0,y,h,6,7,6)
    portrait(c,yun)
    parent_all(root,c)
    # Reference crown-height ratio is about 0.97; these are not personal measurements.
    if not yun:
        root.scale = (.95, .95, .95)
    return root


def export_character(root, name):
    bpy.ops.object.select_all(action='DESELECT')
    root.select_set(True)
    for obj in root.children_recursive:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    blend = os.path.join(OUT, f'{name}-block.blend')
    glb = os.path.join(OUT, f'{name}-block.glb')
    bpy.ops.wm.save_as_mainfile(filepath=blend)
    bpy.ops.export_scene.gltf(
        filepath=glb,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_texcoords=False,
        export_normals=True,
        export_materials='EXPORT',
    )
    return glb


def setup_world():
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items.keys() else 'BLENDER_EEVEE'
    scene.render.resolution_x = 1024
    scene.render.resolution_y = 1024
    scene.eevee.taa_render_samples = 12
    scene.render.film_transparent = False
    scene.render.image_settings.file_format = 'PNG'
    world = bpy.data.worlds.new('Studio')
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.55, 0.58, 0.62, 1)
    bg.inputs['Strength'].default_value = 0.55
    ground = cube('Ground', bpy.context.scene.collection, mat('Ground', (0.42, 0.44, 0.47), 0.8), (0, 0, -0.01), (4, 4, 0.02))
    ground.parent = None
    light = bpy.data.lights.new('Key', 'AREA')
    light.energy = 180
    light.size = 2.4
    key = bpy.data.objects.new('Key', light)
    key.location = (1.4, -2.2, 2.4)
    key.rotation_euler = (math.radians(55), 0, math.radians(25))
    scene.collection.objects.link(key)
    fill = bpy.data.lights.new('Fill', 'AREA')
    fill.energy = 55
    fill.size = 3
    fill_obj = bpy.data.objects.new('Fill', fill)
    fill_obj.location = (-1.8, -1.4, 1.8)
    scene.collection.objects.link(fill_obj)
    cam_data = bpy.data.cameras.new('Review')
    cam_data.type = 'ORTHO'
    cam_data.ortho_scale = 2.15
    cam = bpy.data.objects.new('Review', cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return cam


def look_at(cam, target, location):
    cam.location = location
    direction = Vector(target) - Vector(location)
    cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def set_hidden(root, hidden):
    root.hide_render = hidden
    for obj in root.children_recursive:
        obj.hide_render = hidden


def render_views(yun, miles):
    cam = setup_world()
    yun.location = (-0.42, 0, 0)
    miles.location = (0.42, 0, 0)
    views = {
        'block-front': ((0, -4.4, 0.95), (0, 0, 0.9)),
        'block-rear': ((0, 4.4, 0.95), (0, 0, 0.9)),
    }
    for name, (loc, target) in views.items():
        look_at(cam, target, loc)
        bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', f'{name}.png')
        bpy.ops.render.render(write_still=True)
    # Side views overlap in a shared lineup, so review each figure alone.
    set_hidden(miles, True)
    yun.location = (0, 0, 0)
    look_at(cam, (0, 0, 0.9), (4.2, 0, 0.95))
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-yun-side.png')
    bpy.ops.render.render(write_still=True)
    look_at(cam, (0, 0, 0.9), (0, -4.2, 0.95))
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-yun.png')
    bpy.ops.render.render(write_still=True)
    set_hidden(miles, False)
    set_hidden(yun, True)
    miles.location = (0, 0, 0)
    look_at(cam, (0, 0, 0.95), (4.2, 0, 1.0))
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-miles-side.png')
    bpy.ops.render.render(write_still=True)
    look_at(cam, (0, 0, 0.95), (0, -4.2, 1.0))
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-miles.png')
    bpy.ops.render.render(write_still=True)
    set_hidden(yun, False)
    yun.location.x, miles.location.x = -0.36, 0.36
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-quarter.png')
    look_at(cam, (0, 0, 0.9), (2, -4, 1.2))
    bpy.ops.render.render(write_still=True)
    cam.data.ortho_scale = 0.55
    set_hidden(miles, True)
    yun.location = (0, 0, 0)
    look_at(cam, (0, -0.02, 1.50), (0, -2.2, 1.50))
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-yun-face.png')
    bpy.ops.render.render(write_still=True)
    set_hidden(miles, False)
    set_hidden(yun, True)
    miles.location = (0, 0, 0)
    look_at(cam, (0, -0.02, 1.64), (0, -2.2, 1.64))
    bpy.context.scene.render.filepath = os.path.join(ROOT, '.local-data', 'block-miles-face.png')
    bpy.ops.render.render(write_still=True)
    set_hidden(yun, False)
    cam.data.ortho_scale = 2.15
    yun.location.x, miles.location.x = -0.36, 0.36
    look_at(cam, (0, 0, 0.9), (0, -4, 0.95))


def main():
    yun = build_character(True)
    miles = build_character(False)
    # Save a combined lineup before splitting exports.
    pair_blend = os.path.join(OUT, 'pair-block.blend')
    bpy.ops.wm.save_as_mainfile(filepath=pair_blend)
    export_character(yun, 'yun')
    # Reloading is unnecessary: export uses selection, then restore visibility.
    export_character(miles, 'miles')
    render_views(yun, miles)
    bpy.ops.wm.save_as_mainfile(filepath=pair_blend)
    print('Wrote Yun and Miles scale studies to', OUT)


if __name__ == '__main__':
    main()
