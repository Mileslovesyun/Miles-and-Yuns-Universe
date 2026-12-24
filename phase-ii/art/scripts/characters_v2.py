"""Yun and Miles, Character V2, stages 4-5 (primary geometry and secondary forms).

Run from phase-ii with Blender 4.3:
  blender -b --factory-startup --python-exit-code 1 -P art/scripts/characters_v2.py
Writes only to .local-data/characters/v2. V1 files are never touched.
Authored in millimetres, Z up, soles on zero, front faces -Y. Mesh names keep the
prefixes server/walker.js uses to group arms and legs.
"""
import math
import os
import re
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, '.local-data', 'characters', 'v2')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
TAU = math.tau


# ---------------------------------------------------------------- materials
def mat(name, hexa, rough=.55, spec=.4):
    rgb = [int(hexa[i:i+2], 16)/255 for i in (0, 2, 4)]
    lin = [c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4 for c in rgb]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = spec
    return m


M = {k: mat(k, *v) for k, v in {
    'Skin': ('F0BFA2', .5), 'YunHair': ('7E3A20', .5), 'MilesHair': ('452A1E', .5),
    'Dress': ('DB8FA6', .65), 'Band': ('E3A9B6', .5), 'White': ('F3EFEA', .6),
    'Shirt': ('E9E5DC', .68), 'Denim': ('2B3A55', .75), 'DenimCuff': ('5A6880', .75),
    'Belt': ('26365F', .45), 'Gold': ('C9A255', .3, .7), 'RedShoe': ('C01F26', .22, .6),
    'BrownShoe': ('7A4227', .38), 'Sole': ('33241D', .7), 'EyeWhite': ('F7F3EE', .2),
    'Iris': ('5B3220', .2), 'Pupil': ('140C0A', .12, .6), 'Lash': ('24140F', .5),
    'Lip': ('CF7470', .42), 'MouthLine': ('8A4540', .5), 'Button': ('6B4433', .35),
}.items()}


# ---------------------------------------------------------------- geometry tools
def pchip(xs, ys, x):
    """Monotone cubic interpolation, so profiles never overshoot."""
    xs, ys, x = (np.asarray(v, float) for v in (xs, ys, x))
    h = np.diff(xs)
    d = np.diff(ys)/h
    m = np.zeros(len(xs))
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(xs)-1):
        if d[i-1]*d[i] > 0:
            a, b = 2*h[i]+h[i-1], h[i]+2*h[i-1]
            m[i] = (a+b)/(a/d[i-1]+b/d[i])
    i = np.clip(np.searchsorted(xs, x)-1, 0, len(h)-1)
    t = (x-xs[i])/h[i]
    return ((2*t**3-3*t**2+1)*ys[i]+(t**3-2*t**2+t)*h[i]*m[i]
            + (3*t**2-2*t**3)*ys[i+1]+(t**3-t**2)*h[i]*m[i+1])


def table(rows, x):
    rows = np.array(sorted(rows), float)
    return [pchip(rows[:, 0], rows[:, k], x) for k in range(1, rows.shape[1])]


def curve(points, n):
    """Catmull-Rom resample of points with any number of channels."""
    p = np.array(points, float)
    p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]])
    out = []
    for u in np.linspace(0, len(points)-1, n):
        i = min(int(u), len(points)-2)
        t = u-i
        a, b, c, d = p[i:i+4]
        out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(out)


def rings(R, cap=True):
    """Quad surface through closed rings, R[m][n][3]."""
    m, n = len(R), len(R[0])
    V = [tuple(p) for r in R for p in r]
    F = [(i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j) for i in range(m-1) for j in range(n)]
    if cap:
        for i, flip in ((0, True), (m-1, False)):
            V.append(tuple(np.mean(R[i], axis=0)))
            c = len(V)-1
            for j in range(n):
                a, b = i*n+j, i*n+(j+1) % n
                F.append((b, a, c) if flip else (a, b, c))
    return V, F


def grid(P):
    m, n = len(P), len(P[0])
    return ([tuple(p) for r in P for p in r],
            [(i*n+j, i*n+j+1, (i+1)*n+j+1, (i+1)*n+j) for i in range(m-1) for j in range(n-1)])


class Body:
    def __init__(self, name):
        self.c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(self.c)
        self.root = bpy.data.objects.new(name, None)
        self.c.objects.link(self.root)

    def add(self, name, material, VF, solid=0, sub=0, paint=None):
        V, F = VF
        me = bpy.data.meshes.new(name)
        me.from_pydata([(x/1000, y/1000, z/1000) for x, y, z in V], [], F)
        ob = bpy.data.objects.new(name, me)
        self.c.objects.link(ob)
        ob.parent = self.root
        for m in ([material] if isinstance(material, str) else material):
            me.materials.append(M[m])
        if paint:
            for i, p in enumerate(me.polygons):
                p.material_index = paint(i)
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        if solid:
            s = ob.modifiers.new('Thickness', 'SOLIDIFY')
            s.thickness, s.offset = solid/1000, 1
        if sub:
            s = ob.modifiers.new('Smooth', 'SUBSURF')
            s.levels = s.render_levels = sub
        self.bake(ob)
        for p in ob.data.polygons:
            p.use_smooth = True
        return ob

    def bake(self, ob):
        if not ob.modifiers:
            return
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        ob.modifiers.clear()
        ob.data = me


def loft(rows, n=48, m=40, wave=None, hem=None, e=1.0):
    """Horizontal sections: z, cx, cy, half width, half depth."""
    z = np.linspace(min(r[0] for r in rows), max(r[0] for r in rows), m)
    cx, cy, w, d = table(rows, z)
    a = np.arange(n)*TAU/n
    sx, sy = np.sin(a), -np.cos(a)
    sx, sy = np.sign(sx)*abs(sx)**e, np.sign(sy)*abs(sy)**e
    R = []
    for i in range(m):
        k = 1+(wave(a, z[i]) if wave else 0)
        dz = hem(a, z[i]) if hem else 0
        R.append(np.stack([cx[i]+w[i]*sx*k, cy[i]+d[i]*sy*k, np.full(n, z[i])+dz], 1))
    return rings(R)


def sweep(points, n=20, m=24, wave=None, round_ends=(0, 0), ref=(0, 1, 0)):
    """Tube through (x, y, z, ra, rb); rb runs along the ref axis."""
    C = curve(points, m)
    P, ra, rb = C[:, :3], np.maximum(C[:, 3], .2), np.maximum(C[:, 4], .2)
    T = np.gradient(P, axis=0)
    a = np.arange(n)*TAU/n
    R = []
    for i in range(m):
        t = T[i]/np.linalg.norm(T[i])
        u = np.cross(np.array(ref, float), t)
        u /= np.linalg.norm(u)
        v = np.cross(t, u)
        k = 1+(wave(a, i/(m-1)) if wave else 0)
        R.append(P[i]+np.outer(np.cos(a)*ra[i]*k, u)+np.outer(np.sin(a)*rb[i]*k, v))
    for end, amount in ((0, round_ends[0]), (-1, round_ends[1])):
        if amount:
            t = (T[end]/np.linalg.norm(T[end]))*(-1 if end == 0 else 1)
            mid = P[end]
            extra = [mid+(R[end]-mid)*math.cos(q)+t*amount*math.sin(q) for q in (.5, 1.0, 1.35)]
            R = extra[::-1]+R if end == 0 else R+extra
    return rings(R)


def ball(c, r, n=20, m=12):
    R = []
    for i in range(1, m):
        q = math.pi*i/m
        a = np.arange(n)*TAU/n
        R.append(np.stack([c[0]+r[0]*math.sin(q)*np.cos(a), c[1]+r[1]*math.sin(q)*np.sin(a),
                           np.full(n, c[2]-r[2]*math.cos(q))], 1))
    V, F = rings(R)
    V[-2], V[-1] = (c[0], c[1], c[2]-r[2]), (c[0], c[1], c[2]+r[2])
    return V, F


class Skin:
    """Surface queries in millimetres."""
    def __init__(self, *VFs):
        V, F = [], []
        for v, f in VFs:
            F += [tuple(i+len(V) for i in q) for q in f]
            V += v
        self.t = BVHTree.FromPolygons([Vector(v) for v in V], F)

    def front(self, x, z, lift=0):
        hit, normal, *_ = self.t.ray_cast(Vector((x, -900, z)), Vector((0, 1, 0)))
        if hit is None:
            raise ValueError(f'No surface at {x}, {z}')
        if normal.y > 0:
            normal = -normal
        return np.array(hit+normal*lift), np.array(normal)

    def clear(self, p, gap, axis):
        """Push p outside the surface by gap; axis is an interior point."""
        hit, normal, *_ = self.t.find_nearest(Vector(p))
        if normal.dot(hit-Vector(axis)) < 0:
            normal = -normal
        side = (Vector(p)-hit).dot(normal)
        return np.array(p) if side >= gap else np.array(Vector(p)+normal*(gap-side))


def patch(skin, outline, z0, z1, lift, nx=9, nz=16):
    """Raised cloth panel on the front. outline(t) gives left/right x and dz."""
    P = []
    for i, t in enumerate(np.linspace(0, 1, nz)):
        row = []
        for j, s in enumerate(np.linspace(0, 1, nx)):
            l, r, dz = outline(t, s)
            edge = i in (0, nz-1) or j in (0, nx-1)
            row.append(skin.front(l+(r-l)*s, z0+(z1-z0)*t+dz, -1.5 if edge else lift)[0])
        P.append(row)
    return grid(P)


# ---------------------------------------------------------------- head
class Head:
    def __init__(self, body, yun):
        self.b, self.yun = body, yun
        self.chin = 1366 if yun else 1402
        self.hair = 'YunHair' if yun else 'MilesHair'
        self.build()

    def build(self):
        yun, chin = self.yun, self.chin
        # height above chin, half width, front y, back y
        rows = [(0, 11, -66, -42), (9, 31, -80, -18), (28, 58, -86, 20), (54, 80, -88, 50), (84, 94, -88, 72),
                (115, 99, -88, 88), (160, 101, -93, 98), (200, 91, -84, 88), (230, 62, -58, 56), (245, 26, -28, 18), (250, 4, -10, 0)
                ] if yun else [
                (0, 15, -70, -44), (9, 38, -87, -20), (30, 62, -91, 18), (62, 79, -89, 48), (98, 88, -88, 72),
                (132, 93, -88, 88), (175, 97, -94, 98), (215, 90, -86, 90), (246, 63, -60, 56), (262, 26, -28, 18), (268, 4, -10, 0)]
        H = rows[-1][0]
        m, n = 64, 96
        h = H*(1-np.cos(np.linspace(.03, 1, m)*math.pi))/2
        w, f, bk = table(rows, h)
        th = np.arange(n)*TAU/n
        a = th-.42*np.sin(th)          # denser columns across the face
        # x centre, height, amplitude (forward), sigma x, sigma z
        bumps = [(0, 73, 11.5, 10, 9.5), (0, 94, 5, 8, 18), (0, 44, 4, 22, 10), (0, 12, 4, 17, 11), (0, 26, -2.5, 20, 6),
                 (0, 150, 2, 40, 14)] if yun else [
                 (0, 91, 15, 12.5, 12), (0, 114, 12, 9, 23), (0, 58, 3, 26, 12), (0, 50, 3.5, 13, 5), (0, 13, 6, 21, 13), (0, 34, -3, 24, 8),
                 (0, 168, 4, 45, 12)]
        for s in (-1, 1):
            bumps += ([(s*8, 70, 4.5, 5, 5), (s*36, 114, -20, 21, 18), (s*52, 72, 7, 22, 19), (s*31, 52, 2.5, 9, 9)] if yun else
                      [(s*12, 88, 6, 6.5, 7), (s*34, 134, -19, 20, 16), (s*52, 92, 6, 21, 18), (s*37, 64, 3, 10, 11)])
        R = []
        for i in range(m):
            y0 = .25*(f[i]+bk[i])
            sx, co = np.sin(a), np.cos(a)
            x = w[i]*np.sign(sx)*abs(sx)**.92
            y = np.where(co > 0, y0+(f[i]-y0)*abs(co)**.86, y0+(bk[i]-y0)*abs(co)**.95)
            mask = np.clip(co*2.2, 0, 1)
            for bx, bh, amp, qx, qz in bumps:
                y = y-mask*amp*np.exp(-((x-bx)/qx)**2/2-((h[i]-bh)/qz)**2/2)
            R.append(np.stack([x, y, np.full(n, chin+h[i])], 1))
        VF = rings(R)
        self.b.add('face', 'Skin', VF)
        self.skin = Skin(VF)
        self.eyes()
        self.mouth()
        self.brows()
        self.ears()
        self.centre = np.array([0, 4, chin+(142 if yun else 160)])
        self.radii = np.array([101, 99, 108]) if yun else np.array([97, 98, 108])
        (self.hair_yun if yun else self.hair_miles)()

    def eyes(self):
        yun, chin = self.yun, self.chin
        R = 30 if yun else 26
        ex, ez = (43, chin+114) if yun else (40, chin+134)
        wide, up, low = (.98, .66, .56) if yun else (.98, .56, .46)
        for s in (-1, 1):
            c = np.array([s*ex, (-87 if yun else -85)+R, ez])
            yaw = s*.15

            def at(p, q, r, yaw=yaw, c=c):
                rho, phi = np.hypot(p, q), np.arctan2(q, p)
                d = np.array([math.sin(rho)*math.cos(phi), -math.cos(rho), math.sin(rho)*math.sin(phi)])
                x, y = d[0]*math.cos(yaw)-d[1]*math.sin(yaw), d[0]*math.sin(yaw)+d[1]*math.cos(yaw)
                return c+r*np.array([x, y, d[2]])

            # Eyeball: rings start at the pupil so iris edges are true circles.
            iris, pupil = (.66, .42) if yun else (.60, .36)
            steps = [.12, .28, pupil, pupil+.02, (pupil+iris)/2, iris, iris+.02, .85, 1.1, 1.4, 1.8, 2.3, 2.8]
            gaze = s*.13
            # Past the opening the ball shrinks, so no white shows beyond the lids.
            ring = [[at(q*math.cos(t), q*math.sin(t), R-9*max(0, min(1, (q-1.02)/.3)), gaze) for t in np.arange(32)*TAU/32] for q in steps]
            V, F = rings(ring)
            V[-2] = tuple(at(0, 0, R, gaze))
            paint = [2 if i//32 < 3 else 1 if i//32 < 6 else 0 for i in range(32*(len(steps)-1))]+[2]*32+[0]*32
            self.b.add('eye', ['EyeWhite', 'Iris', 'Pupil'], (V, F), paint=lambda i, p=paint: p[i])
            for dx, dz, r in ((-.24, .26, 3.6 if yun else 3), (.2, -.2, 1.6)):
                g = at(dx, dz, R+.3, gaze)
                self.b.add('glint', 'EyeWhite', ball(g, (r, 1.2, r), 12, 8))

            # Lids: loops radiate from the opening, ready for a blink shape later.
            def edge(t):
                v = math.sin(t)
                inner = -s*math.cos(t)      # 1 at the nose side
                lift = .07*-inner            # outer corner sits slightly higher
                return wide*math.cos(t), (up if v > 0 else low)*np.sign(v)*abs(v)**.82+lift

            lid = []
            for k, r in [(0, R-.5), (0, R+1), (.05, R+1.7), (.18, R+1.7), (.42, R+.4), (.72, R-2.5), (1, R-7)]:
                row = []
                for t in np.arange(40)*TAU/40:
                    p, q = edge(t)
                    row.append(at(p+(1.42*math.cos(t)-p)*k, q+(1.3*math.sin(t)-q)*k, r))
                lid.append(row)
            self.b.add('eyelid', 'Skin', rings(lid, cap=False))
            # Upper lash line, thickest toward the outer corner.
            pts = []
            for u in np.linspace(0, 1, 15):
                t = math.pi*(1-u) if s > 0 else math.pi*u     # nose side to outer corner
                p, q = edge(t)
                k = (2.1 if yun else 1.3)*math.sin(math.pi*min(1, .12+.62*u))+.3
                pts.append((*at(p, q+.02, R+1.6), k, k*.9))
            if yun:
                p, q = edge(0 if s > 0 else math.pi)
                pts.append((*at(p+s*.16, q+.17, R+3), .3, .3))
            self.b.add('lash', 'Lash', sweep(pts, 8, 28, ref=(0, 1, .01)))

    def tube(self, name, material, pts, lift=0, n=10, m=28):
        """pts: x, height above chin, half height, half depth, following the face."""
        out = []
        for x, h, a, b in curve(pts, 17):
            p, _ = self.skin.front(x, self.chin+h, lift)
            out.append((*p, a, b))
        self.b.add(name, material, sweep(out, n, m))

    def mouth(self):
        if self.yun:
            up = [(-25, 50, .4, .5), (-14, 46.5, 2.2, 2.2), (-4, 47, 3, 3), (0, 46, 2.6, 2.8), (4, 47, 3, 3), (14, 46.5, 2.2, 2.2), (25, 50, .4, .5)]
            low = [(-21, 46.5, .4, .5), (-11, 41.5, 2.8, 2.8), (0, 39.5, 3.6, 3.4), (11, 41.5, 2.8, 2.8), (21, 46.5, .4, .5)]
            line = [(-28, 52, .4, .6), (-15, 45, 1, 1.8), (0, 43, 1.1, 3), (15, 45, 1, 1.8), (28, 52, .4, .6)]
            self.tube('lip upper', 'Lip', up)
            self.tube('lip lower', 'Lip', low)
        else:
            line = [(-34, 67, .5, .7), (-19, 60, 1.4, 1.6), (0, 57.5, 1.5, 1.8), (19, 61, 1.4, 1.6), (36, 70, .5, .7)]
        self.tube('mouth line', 'MouthLine', line, .4)

    def brows(self):
        for s in (-1, 1):
            if self.yun:
                pts = [(s*19, 151, .5, .6), (s*24, 154, 2, 2), (s*36, 160, 3.1, 2.6), (s*54, 161, 2.6, 2.3), (s*71, 151, .5, .6)]
            else:
                pts = [(s*12, 170, .8, .8), (s*17, 173, 4, 2.8), (s*33, 180, 5.6, 3.8), (s*54, 178, 5, 3.4), (s*72, 165, .7, .8)]
            self.tube('brow', self.hair, pts, .6)

    def ears(self):
        yun = self.yun
        z = self.chin+(104 if yun else 118)
        k = .78 if yun else .88
        for s in (-1, 1):
            x0 = 95 if yun else 90
            P = []
            for r in np.linspace(0, 1, 10):
                row = []
                for t in np.arange(28)*TAU/28:
                    # Helix rises at the rim, bowl sinks toward the canal.
                    lift = 13*r**1.5-7*math.exp(-((r-.45)/.2)**2)
                    if r > .92:
                        lift -= 7
                    px = lift+4
                    py = 6+r*20*math.cos(t)+lift*.55
                    pz = r*(31 if math.sin(t) > 0 else 27)*math.sin(t)
                    row.append((s*(x0+px*k), py*k+4, z+pz*k))
                P.append(row)
            self.b.add('ear', 'Skin', rings(P, cap=False), solid=3)

    # ------------------------------------------------------------ hair
    def at(self, az, el, lift=0):
        """Point over the skull: azimuth 0 is the face, + is the viewer's right."""
        a, e = math.radians(az), math.radians(el)
        d = np.array([math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)])
        hit = self.skin.t.ray_cast(Vector(self.centre+d*400), Vector(-d))[0]
        base = self.centre+d*self.radii
        if hit is not None and np.linalg.norm(np.array(hit)-self.centre) > np.linalg.norm(base-self.centre):
            base = np.array(hit)
        return base+d*lift

    def lock(self, pts, name='hair lock', n=10, m=18):
        """Tapered lens-shaped clump; pts are (az, el, lift, half width, half thickness)
        or ((x, y, height), half width, half thickness) for free ends."""
        raw = []
        for p in pts:
            if len(p) == 5:
                raw.append((*self.at(*p[:3]), p[3], p[4]))
            else:
                (x, y, h), w, t = p
                raw.append((x, y, self.chin+h, w, t))
        C = curve(raw, m)
        T = np.gradient(C[:, :3], axis=0)
        a = np.arange(n)*TAU/n
        R = []
        for i in range(m):
            t = T[i]/np.linalg.norm(T[i])
            out = C[i, :3]-self.centre
            out = out-t*out.dot(t)
            out /= np.linalg.norm(out)
            side = np.cross(t, out)
            w, d = max(C[i, 3], .3), max(C[i, 4], .3)
            # Ridge along the middle gives a readable strand break between clumps.
            prof = np.where(np.sin(a) > 0, np.sin(a)*(1+.18*np.cos(4*a)), np.sin(a)*.55)
            R.append(C[i, :3]+np.outer(np.cos(a)*w, side)+np.outer(prof*d, out))
        VF = rings(R)
        self.mass.append(VF)
        self.b.add(name, self.hair, VF)

    def cap(self, line, lift):
        """Scalp volume above a hairline: line gives azimuth, elevation pairs."""
        az = np.linspace(-180, 180, 65)[:-1]
        low = pchip(*zip(*line), np.abs(az))
        R = []
        for k, up in [(0, -1), (0, lift*.7), (.06, lift)]+[(q, lift) for q in np.linspace(.15, .97, 14)]:
            R.append([self.at(a, l+(90-l)*k, up) for a, l in zip(az, low)])
        self.mass = [rings(R)]
        self.b.add('hair cap', self.hair, self.mass[0])

    def hair_yun(self):
        self.cap([(0, 38), (35, 34), (60, 14), (78, -14), (100, -40), (140, -48), (180, -50)], 9)
        # Side-parted fringe: from the part, over the brow, toward the viewer's left temple.
        for i, (el0, el1, end) in enumerate([(70, 52, 8), (60, 38, -8), (48, 25, -22)]):
            self.lock([(34-i*4, el0, 6, 5, 4), (12-i*3, el0-8, 14-i*2, 20, 12), (-22-i*2, el1+7, 16-i*2, 22, 13),
                       (-55, el1-10, 14, 22, 11), (-80, end, 9, 12, 7), (-90, end-16, 5, 2, 2)])
        # Shorter side of the parting.
        for i in range(2):
            self.lock([(30, 68-i*6, 5, 5, 4), (46, 48-i*5, 13, 18, 11), (62, 24-i*3, 13, 19, 11), (78, -4, 10, 15, 9), (86, -26, 7, 3, 3)])
        # Bob: long clumps fall from the crown, swell at the cheek and flip out at the ends.
        spots = [74, 92, 111, 130, 150, 170]
        for s in (-1, 1):
            for i, a in enumerate(spots):
                k = 1 if i % 2 else 1.06
                drop = [28, 10, 12, -1, 9, 1][i]+(5 if s < 0 and i % 2 else 0)
                lean = [9, -6, 8, -8, 7, -5][i]
                out = [21, 15, 27, 14, 22, 13][i]*(1.12 if s < 0 else 1)

                def at(r, h, w, t, turn=0, a=a, k=k, drop=drop, s=s):
                    q = math.radians(a+turn)
                    return ((s*math.sin(q)*r*k, -math.cos(q)*(r-5)*k+4, drop+h), w, t)
                # Swell at the cheek, tuck under it, then roll outward and up.
                self.lock([(s*(a+6), 74, 3, 9, 6), (s*(a+3), 48, 12, 25, 13), (s*(a+lean*.3), 18, 17*k, 32, 17), at(130, 76, 34, 20, -lean*.3), at(122, 44, 30, 19, -lean*.4),
                           at(126, 19, 28, 18), at(127+out*.7, 2, 25, 16, lean*.5), at(127+out*1.5, 5, 21, 13, lean), at(127+out*2, 22, 14, 9, lean*1.6), at(127+out*1.9, 39, 3, 3, lean*2)], m=30, n=12)
            # Slim strands riding on the bob break up the even clumps.
            for i, a in enumerate((82, 104, 128, 156)):
                j = 6 if i % 2 else -6
                self.lock([(s*(a-j), 66, 12, 4, 4), (s*a, 40, 25, 9, 6), (s*(a+j), 12, 33, 11, 7),
                           ((s*math.sin(math.radians(a+j))*143, -math.cos(math.radians(a+j))*137+4, 84+i*3), 11, 7),
                           ((s*math.sin(math.radians(a))*137, -math.cos(math.radians(a))*131+4, 48+i*3), 7, 6),
                           ((s*math.sin(math.radians(a-j))*146, -math.cos(math.radians(a-j))*140+4, 26+i*3), 1, 1)], m=22)
            # Small face-framing curl in front of the ear.
            self.lock([(s*70, 20, 8, 7, 5), ((s*104, -45, 104), 13, 9), ((s*111, -50, 62), 14, 10),
                       ((s*119, -58, 34), 10, 8), ((s*137, -62, 26), 6, 5), ((s*150, -60, 42), 1, 1)], m=22)
        # Headband sits behind the fringe and over the crown.
        hair, reach = Skin(*self.mass), []
        qs = np.linspace(-1, 1, 33)
        dirs = [np.array([math.sin(q*1.62), -.16, math.cos(q*1.62)]) for q in qs]
        for d in dirs:
            d /= np.linalg.norm(d)
            hit = hair.t.ray_cast(Vector(self.centre+d*400), Vector(-d))[0]
            reach.append(np.linalg.norm(np.array(hit)-self.centre))
        reach = np.pad(reach, 3, 'edge')
        reach = [reach[i:i+7].max()*.5+reach[i:i+7].mean()*.5 for i in range(33)]
        reach = [g-24*max(0, abs(q)-.86)/.14 for g, q in zip(reach, qs)]
        pts = [(*(self.centre+d*(g+.5)), 4, 12-3*abs(q)) for d, g, q in zip(dirs, reach, qs)]
        self.b.add('headband', 'Band', sweep(pts, 14, 48))

    def hair_miles(self):
        self.cap([(0, 36), (40, 32), (62, 10), (74, -14), (84, 2), (98, 4), (112, -26), (145, -44), (180, -46)], 7)
        for s in (-1, 1):
            # Sideburn, then short clumps around the ear and nape.
            self.lock([(s*66, 46, 0, 5, 4), (s*68, 26, 5, 9, 6), (s*70, 8, 8, 12, 7), (s*73, -12, 6, 8, 5), (s*74, -25, 2, 1.5, 1.5)])
            for i, (a, end) in enumerate([(86, 2), (104, -14), (122, -34), (142, -46), (164, -50)]):
                self.lock([(s*(a-8), 62, 5, 8, 6), (s*(a-3), 38, 13, 21, 12), (s*a, 12, 12, 20, 11),
                           (s*(a+2), (12+end)/2-4, 9, 14, 8), (s*(a+3), end-7, 4, 2, 2)])
        # Top: thick waves lift off the parting (viewer's right) and break to the viewer's left.
        for i, (fwd, rise, reach) in enumerate([(-86, 0, 0), (-60, 14, 8), (-30, 20, 4), (4, 18, -4), (40, 8, -12)]):
            self.lock([((66, fwd+20, 216-i*2), 7, 6), ((44, fwd+4, 252+rise*.6), 22, 15), ((4, fwd-3, 272+rise), 27, 18),
                       ((-42, fwd-5, 264+rise), 25, 16), ((-84-reach*.5, fwd-4, 240+rise), 16, 11),
                       ((-112-reach, fwd-4, 236+rise), 8, 6), ((-131-reach, fwd-2, 250+rise), 1.2, 1.2)], m=26)
        # Fringe clumps across the forehead.
        self.lock([((60, -72, 222), 7, 6), ((34, -97, 232), 19, 12), ((-6, -106, 224), 23, 14), ((-44, -98, 206), 17, 11), ((-72, -76, 188), 8, 6), ((-84, -62, 174), 1.2, 1.2)], m=22)
        self.lock([((52, -84, 216), 6, 5), ((24, -103, 220), 14, 9), ((-8, -109, 208), 13, 8), ((-32, -106, 193), 6, 5), ((-42, -102, 184), 1, 1)], m=20)
        self.lock([((58, -70, 226), 7, 6), ((74, -64, 208), 15, 10), ((86, -50, 184), 12, 8), ((92, -42, 160), 1.5, 1.5)])
        # Loose tufts that break the top outline.
        self.lock([((10, -40, 282), 10, 8), ((-26, -44, 302), 14, 9), ((-60, -46, 302), 9, 6), ((-84, -46, 316), 1, 1)])
        self.lock([((34, 0, 276), 10, 8), ((8, -4, 298), 13, 8), ((-22, -6, 302), 8, 5), ((-42, -6, 312), 1, 1)])


# ---------------------------------------------------------------- hands
def hand(b, s, arm, yun):
    """Forearm, palm and jointed fingers fused into one skin, then reduced."""
    wx, wy, wz = arm[-1][:3]
    k = .86 if yun else 1.0
    parts = [sweep([(s*x, y, z, a, d) for x, y, z, a, d in arm]+[(s*(wx+3*k), wy-3, wz-22*k, 15*k, 27*k)], 24, 30, round_ends=(0, 8))]
    px, py, pz = wx+5*k, wy-5, wz-48*k
    parts.append(ball((s*px, py, pz), (14*k, 37*k, 42*k), 24, 16))
    # Index at the front (-Y). Joints curl gently toward the leg.
    for off, L, r in ((-26, 66, 8.6), (-9, 74, 8.9), (8, 69, 8.5), (24, 54, 7.4)):
        x, y, z = px+1, py+off*k, pz-26*k
        L, r = L*k, r*k
        parts.append(sweep([(s*x, y, z, r, r), (s*(x+1), y*1+off*.03, z-L*.42, r, r), (s*(x-4*k), y+off*.04, z-L*.76, r*.93, r*.93),
                            (s*(x-12*k), y+off*.02, z-L*1.02, r*.78, r*.78)], 14, 16, round_ends=(0, r*.75)))
    parts.append(sweep([(s*(px-3), py-20*k, pz+20*k, 12*k, 13*k), (s*(px-9*k), py-40*k, pz-4*k, 10.5*k, 11*k),
                        (s*(px-14*k), py-49*k, pz-27*k, 9.2*k, 9.2*k), (s*(px-17*k), py-51*k, pz-45*k, 7.4*k, 7.4*k)], 14, 16, round_ends=(0, 6*k)))
    V, F = [], []
    for v, f in parts:
        F += [tuple(i+len(V) for i in q) for q in f]
        V += v
    ob = b.add('arm and hand', 'Skin', (V, F))
    r = ob.modifiers.new('Fuse', 'REMESH')
    r.mode, r.voxel_size = 'VOXEL', .0021
    sm = ob.modifiers.new('Relax', 'CORRECTIVE_SMOOTH')
    sm.factor, sm.iterations, sm.use_only_smooth = .5, 6, True
    b.bake(ob)
    d = ob.modifiers.new('Reduce', 'DECIMATE')
    d.ratio = min(1, 2600/max(1, sum(len(p.vertices)-2 for p in ob.data.polygons)))
    b.bake(ob)
    if not ob.data.materials:
        ob.data.materials.append(M['Skin'])
    for p in ob.data.polygons:
        p.use_smooth = True


# ---------------------------------------------------------------- shoes
def shoe(rows, x0, n=28, m=40, flat=.3, crown=.85):
    """Lengthwise sections: y, half width, bottom z, top z."""
    y = np.linspace(min(r[0] for r in rows), max(r[0] for r in rows), m)
    w, lo, hi = table(rows, y)
    a = np.arange(n)*TAU/n
    c, s = np.cos(a), np.sin(a)
    R = []
    for i in range(m):
        mid = lo[i]+(hi[i]-lo[i])*.38
        z = np.where(s > 0, mid+(hi[i]-mid)*abs(s)**crown, mid-(mid-lo[i])*abs(s)**flat)
        R.append(np.stack([x0+w[i]*np.sign(c)*abs(c)**.8, np.full(n, y[i]), z], 1))
    return rings(R)


def collar(b, torso, name, material, ring, height, rise, point, drop, spread, thick):
    """Turned-down collar: a stand around the neck and one continuous leaf."""
    cy, rn = ring
    P = []
    for a in np.linspace(.10, TAU-.10, 57):
        side = 1 if a < math.pi else -1
        f = min(a, TAU-a)
        out = np.array([math.sin(a), -math.cos(a), 0])
        top = np.array([0, cy, height+rise*(1-math.cos(a))/2])+out*rn
        lead = math.exp(-(f/.62)**2)
        L = drop+(point-drop)*lead
        row = [top+np.array([0, 0, -20])-out*1, top-out*1, top+out*3+np.array([0, 0, 2])]
        for t in (.2, .45, .72, 1):
            p = top+out*(5+L*.62*t*(1-.45*lead))+np.array([side*spread*lead*t, 0, -L*(.78+.12*lead)*t])
            row.append(torso.clear(p, 4.5, (0, 0, height-90)))
        P.append(row)
    b.add(name, material, grid(P), solid=thick, sub=1)


def buttons(b, torso, zs, r, x=0):
    for z in zs:
        p, nrm = torso.front(x, z, 3.5)
        t = np.cross(nrm, (1, 0, 0))
        t /= np.linalg.norm(t)
        u = np.cross(t, nrm)
        a = np.arange(16)*TAU/16
        R = [p+nrm*h+np.outer(np.cos(a)*q, u)+np.outer(np.sin(a)*q, t) for q, h in ((r, -3), (r, 1.2), (r*.82, 2.4), (r*.66, 1.4), (r*.3, 1.3))]
        b.add('button', 'Button', rings(R))


# ---------------------------------------------------------------- Yun
def build_yun():
    b = Body('Yun')
    bod = loft([(1022, 0, 0, 84, 68), (1048, 0, 0, 81, 65), (1100, 0, -2, 91, 73), (1160, 0, -5, 106, 84), (1212, 0, -8, 116, 91),
                (1256, 0, -4, 121, 80), (1284, 0, 0, 112, 66), (1304, 0, 3, 90, 57), (1328, 0, 6, 58, 47), (1344, 0, 8, 42, 42)], 56, 44)
    b.add('bodice', 'Dress', bod)
    torso = Skin(bod)
    # Knife pleats: open at the hem, pressed flat into the waist.
    N = 22

    def pleat(a, z):
        depth = .012+.05*np.clip((1035-z)/330, 0, 1)
        u = (a*N/TAU) % 1
        return depth*(np.where(u < .78, u/.78, (1-u)/.22)*2-1)

    skirt_rows = []
    for z in np.linspace(612, 1040, 14):
        w = 88+176*((1040-z)/428)**.80
        skirt_rows.append((z, 0, 0, w, w*.80))
    n, m = N*6, 30
    V, F = loft(skirt_rows, n, m, wave=pleat)
    zs = np.linspace(612, 1040, m)
    bands = [i for i in range(m-1) if any(lo <= (zs[i]+zs[i+1])/2 <= hi for lo, hi in ((632, 645), (662, 675), (697, 710), (727, 734)))]
    F = F[:n*(m-1)]           # open hem and waist
    b.add('dress skirt', ['Dress', 'White'], (V[:n*m], F), solid=-2, paint=lambda i: 1 if i//n in bands else 0)
    b.add('belt', 'Belt', loft([(1024, 0, 0, 92, 75), (1027, 0, 0, 95, 78), (1056, 0, 0, 90, 74), (1059, 0, 0, 87, 71)], 56, 9))
    # Open square buckle with a prong.
    for x0, z0, x1, z1 in ((-19, 1022, 19, 1022), (19, 1022, 19, 1061), (19, 1061, -19, 1061), (-19, 1061, -19, 1022), (-15, 1041, 15, 1041)):
        r = 3.4 if z0 != 1041 else 2
        b.add('buckle', 'Gold', sweep([(x0, -80.5, z0, r, r), ((x0+x1)/2, -81.5, (z0+z1)/2, r, r), (x1, -80.5, z1, r, r)], 8, 6, round_ends=(2, 2), ref=(0, 1, .02)))
    b.add('placket', 'Dress', patch(torso, lambda t, s: (-12, 12, 0), 1062, 1318, 2.6, 7, 26))
    buttons(b, torso, (1090, 1134, 1178, 1222, 1266), 6)
    b.add('neck', 'Skin', loft([(1300, 0, 10, 50, 46), (1330, 0, 10, 38, 38), (1370, 0, 6, 34, 35), (1410, 0, 2, 38, 40), (1430, 0, 0, 40, 42)], 32, 18))
    collar(b, torso, 'collar', 'White', (9, 44), 1350, 12, 62, 40, 30, 3)
    for s in (-1, 1):
        # Bishop sleeve: eased at the shoulder, full above a gathered cuff.
        def gather(a, t):
            return .035*np.cos(12*a)*np.clip((t-.72)/.28, 0, 1)+.02*np.cos(9*a)*np.clip(.16-t, 0, 1)/.16
        b.add('sleeve', 'Dress', sweep([(s*78, 2, 1266, 22, 36), (s*98, 0, 1248, 33, 46), (s*123, -1, 1210, 38, 47), (s*145, -3, 1155, 40, 46),
                                        (s*170, -7, 1090, 46, 50), (s*188, -14, 1010, 57, 60), (s*200, -20, 955, 60, 62), (s*206, -24, 926, 42, 44)],
                                       48, 44, wave=gather, round_ends=(8, 4)))
        b.add('ruffle', 'White', sweep([(s*204, -23, 938, 40, 42), (s*206, -24, 928, 50, 52), (s*208, -26, 912, 55, 57), (s*210, -27, 897, 50, 52), (s*210, -27, 893, 36, 38)],
                                       72, 14, wave=lambda a, t: .075*np.cos(12*a)*math.sin(math.pi*min(1, t*1.05))))
        hand(b, s, [(206, -24, 930, 30, 32), (217, -32, 880, 28, 30), (233, -44, 825, 23, 25), (247, -54, 775, 17, 21), (252, -58, 752, 16, 21)], True)
        b.add('leg', 'Skin', sweep([(s*61, 0, 930, 64, 70), (s*63, 0, 800, 62, 66), (s*63, -2, 650, 52, 55), (s*62, -5, 540, 43, 46), (s*62, -5, 480, 40, 42),
                                    (s*62, 3, 420, 39, 42), (s*63, 10, 340, 42, 46), (s*62, 9, 250, 34, 38), (s*61, 8, 170, 25, 29), (s*61, 9, 115, 22, 26),
                                    (s*61, 1, 80, 25, 33)], 28, 46))
        b.add('leg foot', 'Skin', sweep([(s*61, 4, 112, 19, 19), (s*61, -4, 84, 25, 22), (s*61, -28, 62, 28, 23), (s*61, -62, 42, 31, 16), (s*61, -92, 28, 32, 10)], 24, 20, round_ends=(6, 6), ref=(0, .6, .8)))
        x = s*61
        b.add('toe upper', 'RedShoe', shoe([(-152, 4, 7, 18), (-146, 19, 4, 28), (-126, 35, 3, 40), (-92, 42, 3, 45), (-52, 37, 12, 47), (-12, 30, 28, 62),
                                            (22, 29, 38, 84), (44, 25, 41, 92), (54, 13, 46, 86), (57, 3, 54, 74)], x))
        b.add('sole', 'Sole', shoe([(-151, 6, 0, 6), (-144, 22, 0, 7), (-122, 37, 0, 8), (-90, 43, 0, 8), (-58, 37, 1, 16), (-46, 32, 6, 20)], x, 20, 18))
        b.add('heel', 'RedShoe', loft([(0, x, 39, 13, 13), (6, x, 38, 13, 13), (24, x, 34, 16, 17), (46, x, 30, 25, 25)], 20, 12))
        b.add('strap', 'RedShoe', sweep([(x-31, -14, 58, 2.5, 7), (x-25, -24, 80, 2.5, 7), (x-11, -31, 91, 2.5, 7), (x+11, -31, 91, 2.5, 7), (x+25, -24, 80, 2.5, 7), (x+31, -14, 58, 2.5, 7)], 12, 26))
        b.add('strap button', 'Gold', ball((x+s*28, -20, 72), (4, 4, 4), 12, 8))
    Head(b, True)
    return b.root


# ---------------------------------------------------------------- Miles
def build_miles():
    b = Body('Miles')

    def hem(a, z):          # shirt tails: long front and back, cut up at the sides
        return 24*np.sin(a)**4*np.clip((960-z)/110, 0, 1)

    # Waist drape reads as soft horizontal folds above the belt line.
    def drape(a, z):
        return .010*np.sin(z/17+2.2*np.sin(a))*np.exp(-((z-985)/60)**2)

    sh = loft([(850, 0, 0, 148, 126), (890, 0, 0, 145, 117), (950, 0, -2, 136, 102), (1030, 0, -3, 136, 101), (1110, 0, -4, 147, 107), (1200, 0, -6, 164, 116),
               (1262, 0, -4, 170, 110), (1306, 0, -1, 160, 95), (1338, 0, 2, 134, 80), (1360, 0, 5, 100, 68), (1378, 0, 7, 72, 60), (1392, 0, 8, 58, 55)], 64, 56, wave=drape, hem=hem)
    V, F = sh
    b.add('shirt', 'Shirt', (V[:64*56], F[:64*55]), solid=-2.5)
    torso = Skin(sh)
    b.add('hips', 'Denim', loft([(792, 0, 4, 40, 50), (806, 0, 4, 92, 76), (840, 0, 2, 132, 92), (900, 0, 0, 131, 93), (980, 0, 0, 124, 90)], 48, 20))
    b.add('placket', 'Shirt', patch(torso, lambda t, s: (-15, 15, 0), 856, 1366, 2.8, 7, 44))
    buttons(b, torso, (888, 974, 1060, 1146, 1232, 1318), 6)
    px = 79
    b.add('pocket', 'Shirt', patch(torso, lambda t, s: (px-37, px+37, -15*(1-abs(2*s-1))*(1-t)), 1168, 1262, 3.2, 13, 15))
    b.add('pocket band', 'Shirt', patch(torso, lambda t, s: (px-38.5, px+38.5, 0), 1244, 1264, 5, 13, 6))
    b.add('neck', 'Skin', loft([(1340, 0, 8, 66, 56), (1372, 0, 8, 51, 50), (1410, 0, 6, 47, 47), (1450, 0, 2, 50, 52), (1475, 0, 0, 52, 54)], 32, 18))
    collar(b, torso, 'collar', 'Shirt', (8, 59), 1398, 14, 76, 46, 30, 3)
    for s in (-1, 1):
        def crease(a, t):   # soft compression folds at the elbow and above the roll
            return .022*np.sin(t*46+1.6*np.sin(a+1))*(np.exp(-((t-.62)/.1)**2)+.8*np.exp(-((t-.93)/.07)**2))
        b.add('sleeve', 'Shirt', sweep([(s*112, 2, 1304, 28, 50), (s*138, 0, 1284, 42, 60), (s*166, 0, 1240, 50, 60), (s*189, -1, 1180, 50, 57), (s*204, -4, 1115, 49, 54),
                                        (s*219, -11, 1040, 50, 52), (s*225, -18, 985, 49, 51)], 40, 48, wave=crease, round_ends=(10, 0)))
        for k, (z0, z1, r) in enumerate(((1006, 962, 55), (984, 944, 57.5))):
            b.add('roll', 'Shirt', sweep([(s*222, -15, z0, r-7, r-5), (s*223, -16, z0-4, r, r+2), (s*(225+k), -19, (z0+z1)/2, r+1.5, r+3.5), (s*(227+k), -22, z1+4, r, r+2), (s*(227+k), -22, z1, r-9, r-7)], 40, 14))
        hand(b, s, [(226, -21, 970, 41, 43), (232, -30, 915, 40, 42), (240, -42, 850, 33, 36), (247, -53, 795, 24, 29), (250, -58, 768, 22, 28)], False)

        def fold(a, t):     # breaks behind the knee and stacked above the turn-up
            return .02*np.sin(t*60+1.8*np.sin(a))*np.exp(-((t-.9)/.07)**2)+.014*np.sin(t*50+2*np.cos(a))*np.exp(-((t-.52)/.07)**2)
        b.add('trousers', 'Denim', sweep([(s*62, 3, 905, 58, 78), (s*67, 3, 815, 67, 83), (s*77, 0, 700, 69, 76), (s*83, -5, 570, 62, 67), (s*86, -8, 480, 59, 64),
                                          (s*89, 0, 380, 57, 63), (s*92, 7, 250, 55, 62), (s*94, 8, 160, 55, 62), (s*94, 6, 104, 57, 65)], 36, 64, wave=fold))
        b.add('turnup', 'DenimCuff', sweep([(s*94, 6, 146, 56, 64), (s*94, 6, 143, 64, 72), (s*94, 6, 120, 66, 74), (s*94, 6, 97, 65, 73), (s*94, 6, 94, 56, 64)], 36, 14))
        x = s*95
        b.add('toe upper', 'BrownShoe', shoe([(-174, 6, 14, 28), (-167, 24, 10, 42), (-146, 42, 10, 56), (-108, 50, 10, 64), (-68, 46, 10, 80), (-28, 42, 10, 106),
                                              (16, 40, 10, 122), (44, 36, 10, 120), (60, 22, 12, 104), (66, 5, 24, 70)], x))
        b.add('toe cap seam', 'Sole', sweep([(x-47, -118, 24, 1.3, 1.3), (x-38, -125, 48, 1.3, 1.3), (x-16, -129, 61.5, 1.3, 1.3), (x+16, -129, 61.5, 1.3, 1.3), (x+38, -125, 48, 1.3, 1.3), (x+47, -118, 24, 1.3, 1.3)], 6, 26))
        b.add('sole', 'Sole', shoe([(-179, 8, 0, 14), (-170, 29, 0, 15), (-146, 47, 0, 15), (-106, 55, 0, 15), (-62, 50, 0, 15), (-20, 45, 0, 15), (30, 44, 0, 15), (60, 27, 0, 15), (70, 7, 0, 14)], x, 24, 36, crown=.3))
        b.add('heel', 'Sole', shoe([(4, 40, 0, 26), (8, 44, 0, 27), (34, 43, 0, 27), (60, 28, 0, 27), (70, 9, 0, 26)], x, 24, 14, crown=.3))
        for i in range(4):
            y, z = -84+i*17, 75+i*9.5
            b.add('toe lace', 'Sole', sweep([(x-20, y+3, z-6, 2, 2.4), (x-8, y, z+3, 2, 2.4), (x+8, y, z+3, 2, 2.4), (x+20, y+3, z-6, 2, 2.4)], 8, 12, round_ends=(2, 2)))
    Head(b, False)
    return b.root


# ---------------------------------------------------------------- output
def stats(root):
    lo, hi, tris = 9, -9, 0
    for o in root.children_recursive:
        o.data.calc_loop_triangles()
        tris += len(o.data.loop_triangles)
        zs = [v.co.z for v in o.data.vertices]
        lo, hi = min(lo, *zs), max(hi, *zs)
    big = sorted(((len(o.data.loop_triangles), o.name) for o in root.children_recursive), reverse=True)[:8]
    print('STATS largest', big)
    print(f'STATS {root.name}: {len(root.children_recursive)} meshes, {tris} triangles, sole {lo*1000:.2f} mm, top {hi*1000:.1f} mm')


def export(root):
    bpy.ops.object.select_all(action='DESELECT')
    for o in [root, *root.children_recursive]:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, root.name.lower()+'-v2.glb'), export_format='GLB',
                              use_selection=True, export_yup=True, export_apply=True, export_texcoords=False)


def studio():
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.eevee.taa_render_samples = 48
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    sc.render.resolution_x = sc.render.resolution_y = 1100
    w = bpy.data.worlds.new('Studio')
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.36, .34, .34, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = .9
    me = bpy.data.meshes.new('Ground')
    me.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(mat('Ground', 'A39C9A', .9))
    sc.collection.objects.link(bpy.data.objects.new('Ground', me))
    for name, loc, energy, size, col in (('Key', (1.8, -2.8, 3), 130, 1.6, (1, .95, .88)), ('Fill', (-2.6, -2.4, 1.8), 45, 2.5, (.86, .9, 1)), ('Rim', (-1.2, 2.6, 2.8), 120, 1.4, (1, 1, 1))):
        d = bpy.data.lights.new(name, 'AREA')
        d.energy, d.size, d.color = energy, size, col
        o = bpy.data.objects.new(name, d)
        o.location = loc
        o.rotation_euler = (Vector((0, 0, 1.1))-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        sc.collection.objects.link(o)
    cam = bpy.data.objects.new('Review', bpy.data.cameras.new('Review'))
    cam.data.type = 'ORTHO'
    sc.collection.objects.link(cam)
    sc.camera = cam
    return cam


def shots(yun, miles):
    cam = studio()

    def shot(name, show, target, offset, scale):
        for r in (yun, miles):
            for o in r.children_recursive:
                o.hide_render = r not in show
        cam.location = Vector(target)+Vector(offset)
        cam.rotation_euler = (-Vector(offset)).to_track_quat('-Z', 'Y').to_euler()
        cam.data.ortho_scale = scale
        bpy.context.scene.render.filepath = os.path.join(OUT, name+'.png')
        bpy.ops.render.render(write_still=True)

    only = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    want = lambda n: not only or n in only
    yun.location.x, miles.location.x = -.36, .36
    for name, off in (('pair-front', (0, -5, .15)), ('pair-quarter', (2.6, -4.2, .5)), ('pair-rear', (0, 5, .3))):
        if want(name):
            shot(name, (yun, miles), (0, 0, .87), off, 1.95)
    if want('pair-stride'):
        # Same pivots, swing and name rule as server/walker.js, at full stride.
        for r in (yun, miles):
            y = r is yun
            for o in r.children_recursive:
                arm = re.match('sleeve|roll|ruffle|arm|finger|thumb', o.name)
                if not arm and not re.match('leg|trousers|turnup|sole|toe|heel|strap', o.name):
                    continue
                side = 1 if sum(v.co.x for v in o.data.vertices) > 0 else -1
                q = side*(-.24 if arm else .26 if y else .36)
                h = (1.26 if y else 1.34) if arm else (.87 if y else .92)
                o.matrix_local = Matrix.Translation((0, 0, h)) @ Matrix.Rotation(q, 4, 'X') @ Matrix.Translation((0, 0, -h))
        shot('pair-stride', (yun, miles), (0, 0, .87), (3.4, -3.6, .4), 1.95)
        for r in (yun, miles):
            for o in r.children_recursive:
                o.matrix_local = Matrix()
    yun.location.x = miles.location.x = 0
    for r, z in ((yun, 1.5), (miles, 1.555)):
        n = r.name.lower()
        for name, off, scale, t in ((n+'-face', (0, -3, 0), .46, (0, 0, z)), (n+'-face-quarter', (1.7, -2.5, .2), .46, (0, 0, z)),
                                    (n+'-face-side', (3, 0, 0), .46, (0, 0, z)), (n+'-side', (4, 0, .1), 1.9, (0, 0, .87)),
                                    (n+'-hand', (1.6, -2.4, .3), .34, (.24, -.05, .75)), (n+'-shoes', (1.5, -2.2, 1), .5, (0, -.04, .08)),
                                    (n+'-torso', (.8, -3, .2), .75, (0, 0, 1.15))):
            if want(name):
                shot(name, (r,), t, off, scale)


def main():
    yun, miles = build_yun(), build_miles()
    for r in (yun, miles):
        stats(r)
        export(r)
    shots(yun, miles)
    yun.location.x, miles.location.x = -.36, .36
    for r in (yun, miles):
        for o in r.children_recursive:
            o.hide_render = False
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'pair-v2.blend'))


main()
