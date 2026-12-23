"""Blender 4.3: isolated deformation proofs from the signed-off GLBs."""
import hashlib
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
import characters as studio

SOURCE = Path(studio.OUT)
REACH = '--reach' in sys.argv
FIT = '--fit' in sys.argv
OUT = SOURCE / ('pose-03' if FIT else 'pose-02' if REACH else 'pose-01')
OUT.mkdir(exist_ok=True)
APPROVED = {
    'yun': 'cb2443f3f9f3640fcd11801268ad4e083d19292ed150a23c1b77bbb02a0697e3',
    'miles': '06661db6603f4c4130ca06f2fd932001641c937c0c470be5ea06b953f4030a12',
}


def load(name):
    path = SOURCE / f'{name}-block-03.glb'
    assert hashlib.sha256(path.read_bytes()).hexdigest() == APPROVED[name]
    bpy.ops.import_scene.gltf(filepath=str(path))
    bpy.context.view_layer.update()
    return bpy.data.objects[name.title()]


def shape(obj, name, transform):
    # Work in unscaled character millimetres, including rotated local meshes.
    basis = obj.matrix_local.copy()
    inverse = basis.inverted()
    if not obj.data.shape_keys:
        obj.shape_key_add(name='Basis')
    key = obj.shape_key_add(name=name, from_mix=False)
    for point in key.data:
        p = (basis @ point.co) * 1000
        transform(p)
        point.co = inverse @ (p / 1000)


def reach_sample(root):
    """Independent half and full reach targets, not additive joint controls."""
    yun = root.name == 'Yun'
    shoulder = Vector((130, 0, 1260) if yun else (168, 0, 1340))
    wrist = Vector((282 if yun else 197, -89, 759))
    elbow = Vector((0, -9, 1020 if yun else 1090))

    def rotate(p, pivot, axis, degrees):
        p.xyz = pivot + Matrix.Rotation(math.radians(degrees), 3, axis) @ (p-pivot)

    def reach(p):
        side = 1 if p.x > 0 else -1
        p.x *= side
        height = p.z
        if part == 'finger':
            rotate(p, Vector((wrist.x, -105, 712)), 'Y', amount*24)
        wrist_weight = min(1, max(0, (797-height)/65))
        rotate(p, wrist, 'Y', -18*amount*wrist_weight)
        t = min(1, max(0, (elbow.z+85-height)/170))
        rotate(p, elbow, 'X', -35*amount*t*t*(3-2*t))
        # Keep the top of the sleeve seated against the torso.
        t = min(1, max(0, (shoulder.z+50-height)/115))
        rotate(p, shoulder, 'Y', -46*amount*t*t*(3-2*t))
        p.x *= side

    for obj in root.children:
        part = obj.name.split('.')[0]
        if part in ('sleeve', 'roll', 'ruffle', 'arm and palm', 'finger', 'thumb'):
            for name, amount in [('Half', .5), ('Reach', 1)]:
                shape(obj, name, reach)


def sample(root):
    yun = root.name == 'Yun'
    head = 1486 if yun else 1618
    joint = Vector((0, -9, 1020 if yun else 1090))

    def neutral(p):
        t = p.x / 37
        p.z -= 10*t*t + 2*t - 3
        p.y -= 1.5*t*t

    def bend(p):
        # Smooth the bend across the sleeve; distal pieces rotate as a unit.
        t = min(1, max(0, (joint.z + 85 - p.z) / 170))
        angle = -math.radians(58) * t*t*(3-2*t)
        p.xyz = joint + Matrix.Rotation(angle, 3, 'X') @ (p-joint)

    def shut(p):
        dx = (abs(p.x)-45)/26
        p.z = head - 17 + 4*dx*dx + .68*(p.z-head+(1 if yun else 4))
        p.y -= 3

    def retract(p):
        p.z = head - 17 + .05*(p.z-head+14)
        p.y += 27

    for obj in root.children:
        part = obj.name.split('.')[0]
        if part == 'smile':
            shape(obj, 'Neutral', neutral)
        elif part in ('eye', 'iris', 'pupil', 'glint', 'lash'):
            side = 'L' if obj.matrix_local.translation.x > 0 else 'R'
            shape(obj, 'Blink.' + side, shut if part == 'lash' else retract)
        elif part in ('sleeve', 'roll', 'ruffle', 'arm and palm', 'finger', 'thumb'):
            shape(obj, 'ElbowProof', bend)


def pose(root, *active):
    counts = dict.fromkeys(active, 0)
    for obj in root.children:
        if obj.data.shape_keys:
            for key in obj.data.shape_keys.key_blocks[1:]:
                key.value = float(key.name in active)
                if key.value:
                    counts[key.name] += 1
    expected = {'Blink.L': 5, 'Blink.R': 5, 'Neutral': 1, 'ElbowProof': 16,
                'Half': 16, 'Reach': 16}
    assert all(count == expected[name] for name, count in counts.items()), counts
    bpy.context.view_layer.update()


def geometry(root):
    graph = bpy.context.evaluated_depsgraph_get()
    return {obj.name: [tuple(obj.matrix_world @ v.co)
                       for v in obj.evaluated_get(graph).data.vertices]
            for obj in root.children}


def capture(label, target, offset, size):
    cam.data.ortho_scale = size
    studio.look_at(cam, target, Vector(target)+Vector(offset))
    scene.render.filepath = str(OUT / (label + '.png'))
    bpy.ops.render.render(write_still=True)


scene = bpy.context.scene
pair = [load(name) for name in APPROVED]
cam = studio.setup_world()
scene.eevee.taa_render_samples = 8
if FIT:
    from fit_study import run
    run(pair, capture, OUT)
    sys.exit(0)
for root, x in zip(pair, (-.42, .42)):
    if REACH:
        reach_sample(root)
    else:
        sample(root)
    root.location.x = x
    heights = [(obj.matrix_world @ v.co).z for obj in root.children for v in obj.data.vertices]
    print(root.name, min(heights), max(heights), flush=True)
    assert abs(min(heights)) < .0001
    assert abs(max(heights) - (1.650 if x < 0 else 1.712)) < .002
rest = [geometry(root) for root in pair]
capture('rest', (0, 0, .9), (0, -4.4, .05), 2.15)
if not REACH:
    for root in pair:
        pose(root, 'ElbowProof', 'Blink.L', 'Blink.R')
    capture('bend', (0, 0, .9), (1.65, -4, .45), 2.15)
for root, other in (pair, pair[::-1]):
    studio.set_hidden(other, True)
    x = root.location.x
    if REACH:
        for target in ('Half', 'Reach'):
            pose(root, target)
            capture(root.name + '-' + target, (x, 0, 1.14), (0, -4, .3), 1.58)
        capture(root.name + '-rear', (x, 0, 1.14), (0, 4, .3), 1.58)
        fingers = [v for name, vertices in geometry(root).items()
                   if name.startswith('finger') for v in vertices if v[0] > x]
        center = sum(map(Vector, fingers), Vector()) / len(fingers)
        capture(root.name + '-hand', center, (2, -3, 1), .26)
    else:
        face = (x, 0, 1.49 if x < 0 else 1.54)
        capture(root.name + '-closed', face, (0, -3, 0), .42)
        capture(root.name + '-arm', (x, -.16, 1), (3, -.6, .12), .85)
        pose(root, 'Neutral')
        capture(root.name + '-neutral', face, (0, -3, 0), .42)
    pose(root)
    studio.set_hidden(other, False)
assert rest == [geometry(root) for root in pair], 'Reset changed rest geometry'
capture('rest-reset', (0, 0, .9), (0, -4.4, .05), 2.15)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'pair.blend'))
