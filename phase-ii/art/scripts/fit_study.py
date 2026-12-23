"""Static fitting samples. Run deformation.py -- --fit, never on live assets."""
from math import copysign, pi, radians

import bpy
import bmesh
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import characters as studio


def parts(root, *names):
    return [o for o in root.children if o.name.split('.')[0] in names]


def fuse(root, legs=False):
    # Fuse the original parts in metre space, smoothing only the sampled copy.
    for side in (-1, 1):
        names = ('leg', 'trousers', 'Thigh') if legs else ('arm and palm', 'finger', 'thumb')
        sources = [o for o in parts(root, *names)
                   if (o.matrix_local @ o.data.vertices[0].co).x * side > 0]
        assert len(sources) == (2 if legs else 6)
        bm = bmesh.new()
        for obj in sources:
            obj.data.transform(obj.matrix_local)
            bm.from_mesh(obj.data)
            bpy.data.objects.remove(obj, do_unlink=True)
        mesh = bpy.data.meshes.new('Seated leg' if legs else 'Fused hand')
        bm.to_mesh(mesh)
        bm.free()
        obj = studio.link(bpy.data.objects.new('Bent leg' if legs else 'Forearm', mesh), root.users_collection[0])
        obj.parent = root
        studio.assign(obj, bpy.data.materials['Denim' if legs and root.name == 'Miles' else 'Skin'])
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        mesh.remesh_voxel_size = .004 if legs else .0015
        bpy.ops.object.voxel_remesh()
        mod = obj.modifiers.new('Blend joints', 'SMOOTH')
        mod.iterations = 24 if legs else 8
        mod.factor = .75
        bpy.ops.object.modifier_apply(modifier=mod.name)
        studio.shade(obj)
        bm = bmesh.new()
        bm.from_mesh(obj.data)
        assert all(v.is_manifold for v in bm.verts)
        bm.verts.ensure_lookup_table()
        seen, todo = set(), [bm.verts[0]]
        while todo:
            v = todo.pop()
            if v not in seen:
                seen.add(v)
                todo.extend(e.other_vert(v) for e in v.link_edges)
        assert len(seen) == len(bm.verts), 'Disconnected limb'
        bm.free()


def eyelids(root, amount):
    # Two curved skin surfaces meet along a bowed lash line. Eye geometry stays put.
    yun = root.name == 'Yun'
    center = 1.472 if yun else 1.604
    face, = parts(root, 'face')
    for obj in parts(root, 'lash'):
        obj.hide_render = obj.hide_viewport = True
    for side in (-1, 1):
        for half in ('upper', 'lower', 'line'):
            verts, faces = [], []
            for i in range(41):
                u = (i-20)/20
                arc = (1-u*u)**.5
                closed = -.003 + .005*u*u
                hi = closed*amount + (1-amount)*.019*arc
                lo = closed*amount - (1-amount)*.021*arc
                start, end = {'upper': (hi, .035), 'lower': (-.039, lo),
                              'line': (hi-.0026*arc, hi+.0026*arc)}[half]
                for j in range(13):
                    h = start + (end-start)*j/12
                    x = side*.044 + .034*u
                    hit, point, _, _ = face.ray_cast((x, -.2, center+h), (0, 1, 0))
                    assert hit
                    # Feather the edge into the exact approved cheek surface.
                    radius = u*u + (h/.035)**2
                    weight = max(0, 1-radius)**2
                    depth = point.y + .00015 - .023*weight
                    if half == 'line':
                        depth -= .001
                    verts.append((x, depth, center+h))
                    k = len(verts)-1
                    if i and j:
                        faces.append((k-14, k-1, k, k-13))
            mesh = bpy.data.meshes.new(half)
            mesh.from_pydata(verts, [], faces)
            obj = studio.link(bpy.data.objects.new('Lid', mesh), root.users_collection[0])
            obj.parent = root
            studio.assign(studio.shade(obj), bpy.data.materials['Pupil' if half == 'line' else 'Skin'])


def seat(root):
    yun = root.name == 'Yun'
    shift = .355 if yun else .365
    knee = .480 if yun else .510
    for obj in list(root.children):
        part = obj.name.split('.')[0]
        if part in ('leg', 'trousers'):
            # Compress only the upper rings into the knee cap; preserve the calf.
            for v in obj.data.vertices:
                if v.co.z > knee:
                    v.co.z = knee + (v.co.z-knee)*.105
            obj.location.y -= .36
        elif part in ('strap', 'heel', 'toe', 'sole', 'turnup'):
            obj.location.y -= .36
        elif part == 'dress':
            # Open the blockout cap, swing the pleats over the thighs and keep the belt fixed.
            bm = bmesh.new()
            bm.from_mesh(obj.data)
            bm.normal_update()
            cap = [f for f in bm.faces if f.calc_center_median().z < .615 and f.normal.z < -.45]
            print('Cap triangles', len(cap), flush=True)
            bmesh.ops.delete(bm, geom=cap, context='FACES')
            for v in bm.verts:
                x, y, z = v.co
                t = min(1, max(0, (1.04-z)/.43))
                radius = .095 + .175*t**.82
                # A round waist opens into a broad lap with squared knee corners.
                spread = 1-(1-t)**6
                u, w = x/radius, y/(radius*.79)
                power = 1-.52*spread
                breadth = .095+.078*spread+.036*t
                back = .075+.049*spread
                front = .075+.428*(1-(1-t)**1.7)
                depth = (back-front)/2 + (back+front)/2*copysign(abs(w)**power, w)
                lap = min(1, max(0, (.075-depth)/.175))
                drop = max(0, (t-.70)/.30)
                height = .685-.244*t + lap*(.18*t-.147*drop)
                v.co = (breadth*copysign(abs(u)**power, u), depth, height)
            bm.to_mesh(obj.data)
            bm.free()
        else:
            if part == 'shirt':
                for v in obj.data.vertices:
                    front = min(1, max(0, (.05-v.co.y)/.09))
                    v.co.z += max(0, 1.015-v.co.z)*front*.84
            if part == 'button' and not yun and obj.location.z < 1:
                obj.location.z = 1.000
                obj.location.y = -.121
            if part in ('sleeve', 'ruffle', 'roll', 'Forearm'):
                pivot = Vector((0, 0, 1.26 if yun else 1.34))
                obj.matrix_local = (Matrix.Translation(pivot) @ Matrix.Rotation(radians(-37), 4, 'X')
                                    @ Matrix.Translation(-pivot) @ obj.matrix_local)
            obj.location.z -= shift
    for side in (-1, 1):
        x = side*(.068 if yun else .08)
        r = .066 if yun else .079
        thigh = studio.form(root.users_collection[0], 'Thigh',
                            bpy.data.materials['Skin' if yun else 'Denim'],
                            [(y, x*1000, z, w, d) for y, z, w, d in [
                                (-65, 542, 25, 30), (0, 535, 1000*r, 100 if yun else 78),
                                (155, 535, 1000*r, 94 if yun else 72), (340, 505, 1000*r, 65),
                                (400, 500, 44, 46), (420, 500, 8, 10)]])
        thigh.rotation_euler.x = pi/2
        thigh.parent = root
    bpy.context.view_layer.update()
    fuse(root, legs=True)
    # Flatten soft contact over the seat; leave the shin and ankle untouched.
    bpy.context.view_layer.update()
    assert len(parts(root, 'Bent leg')) == len(parts(root, 'sole')) == 2
    for leg in parts(root, 'Bent leg'):
        for v in leg.data.vertices:
            if v.co.y * root.scale.x > -.282:
                v.co.z = max(v.co.z, .440 / root.scale.z)
        leg.data.update()
        contact = min(p.z for v in leg.data.vertices
                      if -.2775 <= (p := leg.matrix_world @ v.co).y <= .1275)
        assert abs(contact-.440) < .0001, contact
    for sole in parts(root, 'sole'):
        assert abs(min((sole.matrix_world @ v.co).z for v in sole.data.vertices)) < .0001
    if yun:
        bpy.context.view_layer.update()
        graph = bpy.context.evaluated_depsgraph_get()
        skirt = BVHTree.FromObject(parts(root, 'dress')[0], graph)
        for leg in parts(root, 'Bent leg'):
            overlaps = skirt.overlap(BVHTree.FromObject(leg, graph))
            print('Skirt contacts', len(overlaps), flush=True)
            if overlaps:
                points = [parts(root, 'dress')[0].data.polygons[index].center for index, _ in overlaps]
                print('Contact bounds', [(min(axis), max(axis)) for axis in zip(*points)], flush=True)
            assert not overlaps, 'Seated skirt intersects leg'
    print('Seat and soles verified:', root.name, flush=True)


def run(pair, capture, out):
    for root, other in (pair, pair[::-1]):
        studio.set_hidden(other, True)
        yun = root.name == 'Yun'
        fuse(root)
        capture(root.name+'-hand', (.28, -.1, .72) if yun else (.187, -.1, .685),
                (3, -1, .4), .19)
        for amount, label in ((.5, 'half'), (1, 'closed')):
            eyelids(root, amount)
            capture(root.name+'-'+label, (0, -.09, 1.48 if yun else 1.53), (0, -3, 0), .32)
            capture(root.name+'-'+label+'-angle', (0, -.09, 1.48 if yun else 1.53), (2, -3, 0), .32)
            if amount == 1:
                bpy.ops.wm.save_as_mainfile(filepath=str(out / (root.name+'-lids.blend')))
            for lid in parts(root, 'Lid'):
                bpy.data.objects.remove(lid, do_unlink=True)
        studio.set_hidden(other, False)
    for root in pair:
        studio.set_hidden(root, False)
        for lash in parts(root, 'lash'):
            lash.hide_viewport = False
        root.location.x = -.39 if root.name == 'Yun' else .39
        seat(root)
    studio.cube('Seat reference', bpy.context.scene.collection, studio.BELT,
                (0, -.075, .415), (1.6, .405, .05))
    capture('front', (0, -.12, .67), (0, -4, .35), 1.75)
    capture('quarter', (0, -.12, .67), (2, -4, .75), 1.75)
    capture('rear', (0, -.12, .67), (0, 4, .35), 1.75)
    for root, other in (pair, pair[::-1]):
        studio.set_hidden(other, True)
        capture(root.name+'-side', (root.location.x, -.15, .67), (4, -.2, .1), 1.58)
        studio.set_hidden(other, False)
    bpy.ops.wm.save_as_mainfile(filepath=str(out / 'seated.blend'))
