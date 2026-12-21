import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { wick } from './fixtures'
import { mantel } from './mantel'
import { panel, turned, star, bough, type Pattern } from './ornament'
import { staticBatches } from './batches'
import { pack, type FurnitureBatch } from './transfer'
import { projectFinish, type Finish } from './finishes'
import { layout, type Piece } from './layout'

const wood = 'walnut',
  gold = 'brass',
  blue = 'velvet',
  red = 'upholstery',
  white = 'linen',
  stone = 'marble'
type Surface = Finish | number | 'pattern'
type Emit = (g: T.BufferGeometry, m: Surface) => void

// Model in piece coordinates. Bake the transform before lighting so the
// fireplace, reading light and shadow gradients stay in castle metres.
export function modelPiece([kind, X, Y, Z, w, d, h, q = 0]: Piece, emit: Emit) {
  const put = (g: T.BufferGeometry, m: Surface, x = 0, y = 0, z = 0) => {
    const part = g.index ? g.toNonIndexed() : g
    part.translate(x, y, z)
    part.computeVertexNormals()
    if (m !== 'pattern' && typeof m !== 'number')
      projectFinish(part, m === wood || m === 'oak')
    part.rotateY((q * Math.PI) / 2).translate(X, Y + 0.011, Z)
    emit(part, m)
  }
  const box = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    m: Surface,
    r = 0,
  ) =>
    put(
      r ? new RoundedBoxGeometry(a, b, c, 1, r) : new T.BoxGeometry(a, b, c),
      m,
      x,
      y,
      z,
    )
  const rod = (
    x: number,
    y: number,
    z: number,
    r: number,
    b: number,
    m: Surface,
    base = r,
  ) => put(new T.CylinderGeometry(r, base, b, 12), m, x, y, z)
  const oval = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    m: Surface,
  ) => put(new T.SphereGeometry(1, 12, 8).scale(a, b, c), m, x, y, z)
  const rim = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    m: Surface,
  ) => put(new T.TorusGeometry(a, b, 5, 24).rotateX(Math.PI / 2), m, x, y, z)
  const jewel = (x: number, y: number, z: number, r: number, m: Surface) =>
    put(new T.IcosahedronGeometry(r, 0), m, x, y, z)
  const front = (
    key: Pattern,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
  ) => put(panel(key, a, b), 'pattern', x, y, z)
  const flat = (
    key: Pattern,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
  ) => put(panel(key, a, b).rotateX(-Math.PI / 2), 'pattern', x, y, z)
  const cord = (points: T.Vector3[], r: number, m: Surface, segments = 12) =>
    put(
      new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, r, 5, false),
      m,
    )
  const legs = (height: number) => {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const x = i * (w / 2 - 0.075),
          z = j * (d / 2 - 0.075)
        rod(x, height / 2, z, 0.048, height, wood, 0.031)
        rod(x, 0.054, z, 0.043, 0.035, gold)
        put(
          turned(
            [
              [0.037, -0.064],
              [0.059, -0.02],
              [0.059, 0.018],
              [0.039, 0.065],
            ],
            8,
          ),
          wood,
          x,
          height * 0.72,
          z,
        )
      }
  }
  const frame = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    mat: Surface,
  ) => {
    box(x, y, z, a, b, 0.04, wood)
    box(x, y, z + 0.025, a - 0.055, b - 0.055, 0.016, gold)
    box(x, y, z + 0.04, a - 0.094, b - 0.094, 0.016, mat)
  }
  const candle = (x: number, y: number, z: number) => {
    rod(x, y + 0.035, z, 0.035, 0.07, gold, 0.069)
    rod(x, y + 0.148, z, 0.032, 0.16, white)
    oval(x, y + 0.26, z, 0.022, 0.045, 0.022, wick)
  }
  const paper = (x: number, y: number, z: number) => {
    box(x, y + 0.009, z, 0.32, 0.018, 0.214, 'paper')
    put(
      new T.OctahedronGeometry(0.042).scale(1, 0.23, 1),
      0x9b2734,
      x,
      y + 0.025,
      z,
    )
  }
  const vase = (x: number, y: number, z: number) => {
    put(
      turned([
        [0.065, 0],
        [0.122, 0.09],
        [0.112, 0.175],
        [0.046, 0.222],
        [0.046, 0.275],
        [0.061, 0.295],
        [0.049, 0.303],
        [0.037, 0.289],
        [0.031, 0.253],
      ]),
      'ceramic',
      x,
      y,
      z,
    )
    rod(x, y + 0.154, z, 0.121, 0.023, gold)
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.371,
        top = 0.29 + 0.293 * Math.cos(a),
        u = x - 0.293 * Math.sin(a),
        v = z + 0.061 * Math.sin(i * 2)
      cord(
        [
          new T.Vector3(x, y + 0.26, z),
          new T.Vector3((x + u) * 0.5, y + 0.403, (v + z) * 0.5),
          new T.Vector3(u, y + top, v),
        ],
        0.007,
        0x245534,
        4,
      )
      for (let j = 0; j < 6; j++) {
        const angle = (j * Math.PI) / 3
        put(
          new T.IcosahedronGeometry(1, 0)
            .scale(0.039, 0.027, 0.022)
            .rotateZ(0.45)
            .translate(0.039, 0, 0)
            .rotateY(angle),
          i % 2 ? 0xb62c47 : 0xffe0b7,
          u,
          y + top,
          v,
        )
      }
      jewel(u, y + top + 0.011, v, 0.027, gold)
      put(
        new T.OctahedronGeometry(1)
          .scale(0.041, 0.112, 0.023)
          .rotateZ(a + 0.54),
        0x286248,
        (x + u) / 2,
        y + 0.404,
        (v + z) / 2,
      )
    }
  }
  const cup = (x: number, y: number, z: number, sign: number) => {
    rod(x, y + 0.007, z, 0.111, 0.014, white)
    put(
      turned([
        [0.045, 0.014],
        [0.068, 0.094],
        [0.068, 0.123],
        [0.061, 0.123],
        [0.061, 0.095],
        [0.043, 0.04],
      ]),
      'ceramic',
      x,
      y,
      z,
    )
    rod(x, y + 0.102, z, 0.062, 0.009, 0x632c1c)
    rim(x, y + 0.125, z, 0.064, 0.005, gold)
    put(
      new T.TorusGeometry(0.036, 0.008, 4, 12).scale(0.86, 1, 1),
      gold,
      x + sign * 0.075,
      y + 0.071,
      z,
    )
  }
  const pot = (x: number, y: number, z: number, r: number, lid = true) => {
    const metal = 0xb86c3d
    put(
      turned(
        [
          [0.76, 0],
          [0.965, 0.15],
          [1, 1.1],
          [0.935, 1.1],
          [0.911, 0.21],
          [0, 0.21],
        ],
        16,
      ).scale(r, r, r),
      metal,
      x,
      y,
      z,
    )
    rim(x, y + r * 1.094, z, r, 0.011, gold)
    if (lid) {
      rod(x, y + 1.22 * r, z, 0.33 * r, 0.228 * r, metal, r)
      rod(x, y + 1.413 * r, z, 0.141 * r, 0.15 * r, gold, 0.085 * r)
    }
    for (const side of [-1, 1])
      put(
        new T.TorusGeometry(0.048, 0.012, 5, 12),
        gold,
        x + side * (r + 0.035),
        y + 0.834 * r,
        z,
      )
  }
  const bottle = (x: number, y: number, z: number, r: number, m: Surface) => {
    put(
      turned(
        [
          [0.78, 0],
          [1, 0.35],
          [0.91, 2.6],
          [0.34, 2.95],
          [0.34, 3.91],
          [0.45, 3.97],
          [0.45, 4.17],
          [0, 4.17],
        ],
        10,
      ).scale(r, r, r),
      m,
      x,
      y,
      z,
    )
    rod(x, y + 1.58 * r, z, r, 0.86 * r, 'paper')
    rod(x, y + 4.3 * r, z, 0.36 * r, 0.26 * r, gold)
  }
  if (kind === 'rug') {
    box(0, 0.004, 0, w, 0.008, d, red)
    flat('rug', 0, 0.0105, 0, w - 0.014, d - 0.014)
  } else if (['chair', 'seat', 'bench', 'sofa', 'stool'].includes(kind)) {
    const fabric = kind === 'sofa' ? blue : kind === 'seat' ? 'leather' : red
    legs(0.38)
    box(0, 0.37, 0, w, 0.12, d, wood, 0.04)
    box(0, 0.435, 0, w - 0.025, 0.028, d - 0.025, gold)
    const seats = kind === 'sofa' ? 3 : kind === 'bench' ? 2 : 1
    const span = (w - 0.05) / seats
    for (let k = 0; k < seats; k++) {
      const x = (k - (seats - 1) / 2) * span
      box(x, 0.506, 0, span - 0.005, 0.14, d - 0.045, fabric, 0.063)
      box(x, 0.493, d / 2 - 0.021, span - 0.059, 0.012, 0.009, gold)
    }
    if (kind === 'stool') return
    box(0, (h + 0.39) / 2, -d / 2 + 0.078, w, h - 0.39, 0.15, wood, 0.068)
    box(
      0,
      (h + 0.44) / 2,
      -d / 2 + 0.144,
      w - 0.09,
      h - 0.52,
      0.106,
      fabric,
      0.049,
    )
    for (let j = 0; j < Math.floor(w / 0.17); j++)
      jewel(
        ((j + 0.5) * w) / Math.floor(w / 0.17) - w / 2,
        h - 0.106,
        -d / 2 + 0.199,
        0.014,
        gold,
      )
    // A carved surround and inlaid back on the side facing the aisle.
    if (kind === 'seat' || kind === 'chair') {
      const top = h - 0.064,
        y = (top + 0.53) / 2
      put(
        panel('tracery', w - 0.119, top - 0.53).rotateY(Math.PI),
        'pattern',
        0,
        y,
        -d / 2 + 0.0005,
      )
      for (const i of [-1, 1])
        rod(i * (w / 2 - 0.053), 0.716, -d / 2 + 0.066, 0.026, h - 0.718, gold)
      front('wine', 0, (h + 0.45) / 2, -d / 2 + 0.201, w - 0.197, h - 0.728)
    }
    if (kind !== 'seat')
      for (const i of [-1, 1]) {
        box(
          i * (w / 2 - 0.068),
          0.61,
          0.02,
          0.13,
          0.29,
          d - 0.085,
          fabric,
          0.06,
        )
        if (kind === 'sofa') {
          const cushion = (g: T.BufferGeometry, m: Surface) =>
            put(
              g.rotateZ(i * 0.21).rotateX(-0.2),
              m,
              i * w * 0.29,
              0.77,
              -0.095,
            )
          cushion(
            new RoundedBoxGeometry(0.39, 0.39, 0.15, 2, 0.069),
            i > 0 ? red : white,
          )
          cushion(
            panel(i > 0 ? 'wine' : 'indigo', 0.273, 0.273).translate(
              0,
              0,
              0.078,
            ),
            'pattern',
          )
        }
      }
    if (kind === 'sofa') {
      for (const sign of [-1, 1])
        box(
          sign * w * 0.151,
          0.786,
          -d / 2 + 0.199,
          0.012,
          0.362,
          0.008,
          0x112342,
        )
      for (const j of [-1, 0, 1])
        for (const sign of [-1, 1])
          jewel(j * w * 0.297 + sign * 0.096, 0.805, -d / 2 + 0.202, 0.02, gold)
    }
  } else if (kind === 'bed') {
    box(0, 0.25, 0, w, 0.39, d, wood, 0.06)
    box(0, 0.421, 0, w, 0.045, d, gold)
    box(0, 0.58, 0, w - 0.13, 0.28, d - 0.06, white, 0.1)
    box(0, 0.72, 0.27, w - 0.136, 0.13, d - 0.62, blue, 0.06)
    box(0, 1, -d / 2 + 0.044, w - 0.26, 1.53, 0.087, wood, 0.04)
    front('indigo', 0, 1.244, -d / 2 + 0.09, w - 0.37, 0.934)
    put(star(0.144), gold, 0, 1.702, -d / 2 + 0.095)
    // A softly rolled foot quilt with embroidered folds at both edges.
    put(
      panel(
        'wine',
        w - 0.18,
        0.65,
        (p, u, v) => {
          p.z =
            0.014 * Math.cos(v * 17) +
            0.009 * Math.sin(u * 19) -
            0.16 * Math.pow(Math.abs(u - 0.5) * 2, 20)
        },
        28,
        10,
      ).rotateX(-Math.PI / 2),
      'pattern',
      0,
      0.813,
      0.59,
    )
    for (const i of [-1, 1]) {
      oval(i * 0.464, 0.778, -0.72, 0.443, 0.115, 0.26, white)
      box(i * 0.358, 0.929, -0.824, 0.643, 0.41, 0.163, red, 0.079)
      front('wine', i * 0.358, 0.926, -0.738, 0.486, 0.285)
      for (const j of [-1, 1]) {
        const x = i * (w / 2 - 0.09),
          z = j * (d / 2 - 0.09)
        rod(x, 1.55, z, 0.047, 3.1, wood, 0.063)
        for (const y of [0.43, 0.95, 2.82, 3.03, 3.177])
          put(
            turned(
              [
                [0.05, -0.063],
                [0.077, -0.029],
                [0.073, 0.03],
                [0.043, 0.064],
              ],
              10,
            ),
            gold,
            x,
            y,
            z,
          )
        // One continuous lined curtain, narrowed by its tieback.
        const curtain = (u: number, v: number) => {
          const fan =
            0.14 + 0.46 * Math.pow(Math.min(1, Math.abs(v - 0.39) * 2.18), 1.19)
          return new T.Vector3(
            x +
              i *
                (0.013 +
                  0.045 * Math.cos(10 * Math.PI * u) +
                  0.012 * Math.sin(12 * v)),
            0.207 + 2.693 * v + 0.041 * (1 - v) * Math.sin(u * 10 * Math.PI),
            z - j * (0.052 + fan * u),
          )
        }
        const drape = new T.PlaneGeometry(1, 1, 25, 12)
        const vertices = drape.attributes.position
        for (let k = 0; k < vertices.count; k++) {
          const v = curtain(
            drape.attributes.uv.getX(k),
            drape.attributes.uv.getY(k),
          )
          vertices.setXYZ(k, v.x, v.y, v.z)
        }
        put(drape, blue)
        for (const u of [0.015, 0.99])
          cord(
            Array.from({ length: 13 }, (_, k) => curtain(u, k / 12)),
            0.012,
            gold,
          )
        box(x, 1.256, z - j * 0.14, 0.151, 0.052, 0.232, gold)
        rod(x, 1.167, z - j * 0.248, 0.023, 0.142, gold, 0.033)
        jewel(x, 1.219, z - j * 0.25, 0.046, gold)
      }
      box(i * (w / 2 - 0.042), 2.94, 0, 0.083, 0.245, d, blue)
      box(0, 2.94, i * (d / 2 - 0.072), w, 0.245, 0.046, blue)
      box(0, 2.83, i * (d / 2 - 0.068), w, 0.032, 0.052, gold)
      // Gilt cords follow the scallops on the canopy apron.
      for (let k = -1; k <= 1; k++) {
        const u = (k * (w - 0.29)) / 3
        cord(
          Array.from(
            { length: 9 },
            (_, q) =>
              new T.Vector3(
                u + ((q / 8 - 0.5) * (w - 0.29)) / 3,
                2.831 - 0.148 * Math.sin((Math.PI * q) / 8),
                i * (d / 2 - 0.018),
              ),
          ),
          0.016,
          gold,
          8,
        )
      }
    }
    box(0, 3.084, 0, w, 0.068, d, wood)
    for (let i = -1; i <= 1; i++) {
      const span = (w - 0.29) / 3
      put(
        panel(
          'indigo',
          span,
          0.24,
          (p, u, v) => {
            p.y -= 0.15 * (1 - v) * Math.sin(Math.PI * u)
            p.z = 0.006 * Math.sin(8 * Math.PI * u)
          },
          16,
          4,
        ),
        'pattern',
        i * span,
        2.95,
        d / 2 - 0.032,
      )
      put(star(0.054), gold, i * span, 2.781, d / 2 - 0.015)
    }
  } else if (['books', 'wardrobe', 'cabinet', 'chest'].includes(kind)) {
    const shelf = kind === 'books'
    box(0, h / 2, -d / 2 + 0.032, w, h, 0.064, wood)
    for (const i of [-1, 1])
      box(i * (w / 2 - 0.038), h / 2, 0, 0.076, h, d, wood)
    for (const y of [0.065, h - 0.065]) {
      box(0, y, 0, w, 0.126, d, wood)
      box(0, y, d / 2 - 0.01, w, 0.026, 0.021, gold)
    }
    if (shelf) {
      const rows = Math.floor((h - 0.22) / 0.34),
        cols = Math.floor((w - 0.22) / 0.099)
      const bindings: Surface[] = [
        'bookCloth',
        'leather',
        blue,
        red,
        'oak',
        0x542738,
        0x32475e,
        0x1c463c,
      ]
      const uniform = (k: number, j: number) =>
        Math.abs(Math.sin(k * 9.17 + j * 1.147 + w * 8.13))
      for (let j = 0; j < rows; j++) {
        const rise = (h - 0.26) / rows,
          y = 0.13 + j * rise
        box(0, y, 0, w, 0.041, d, wood)
        box(0, y, d / 2 - 0.004, w - 0.12, 0.009, 0.008, gold)
        const sizes = Array.from(
          { length: cols },
          (_, k) => 0.61 + uniform(k + 4, j) * 0.8,
        )
        const scale = (w - 0.193) / sizes.reduce((a, b) => a + b, 0)
        let left = -(w - 0.193) / 2
        for (let k = 0; k < cols; k++) {
          const span = sizes[k] * scale,
            x = left + span / 2,
            a = span - 0.006
          left += span
          const t = uniform(k, j)
          const b = (rise - 0.042) * (0.61 + 0.354 * t)
          const m = bindings[Math.floor(uniform(k + 6, j + 3) * 7.999)]
          const z = 0.006 + 0.029 * uniform(k + 8, j + 7),
            spine = d / 2 - 0.071 + z
          box(x, y + 0.02 + b / 2, z, a, b, d - 0.142, m)
          // Flush embossed spine bands. Avoid individual boxes for tiny foil.
          for (const level of [0.16, 0.845])
            put(
              new T.PlaneGeometry(a, 0.009),
              gold,
              x,
              y + 0.021 + level * b,
              spine + 0.0018,
            )
          if (k % 3 !== 1) {
            put(
              new T.PlaneGeometry(a * 0.69, 0.044),
              k % 2 ? 0x572733 : 0x172236,
              x,
              y + 0.021 + b * 0.625,
              spine + 0.0018,
            )
            put(
              new T.PlaneGeometry(a * 0.46, 0.008),
              gold,
              x,
              y + 0.021 + b * 0.625,
              spine + 0.0034,
            )
          }
        }
      }
    } else
      for (const i of [-1, 1]) {
        box(
          i * (w / 2 - 0.097),
          h / 2,
          d / 2 - 0.088,
          0.058,
          h - 0.23,
          0.084,
          wood,
        )
        frame(
          (i * (w - 0.175)) / 4,
          h / 2,
          d / 2 - 0.056,
          (w - 0.19) / 2,
          h - 0.27,
          kind === 'chest' ? 'leather' : 'oak',
        )
        if (kind === 'chest') {
          for (const j of [-1, 1]) {
            if (j === 1)
              box(
                i * w * 0.32,
                h / 2,
                d / 2 - 0.006,
                0.064,
                h - 0.066,
                0.012,
                gold,
              )
            if (j === 1) box(i * w * 0.32, h - 0.006, 0, 0.064, 0.012, d, gold)
            box(
              i * (w / 2 - 0.091),
              h / 2 + j * (h / 2 - 0.106),
              d / 2 - 0.01,
              0.153,
              0.174,
              0.019,
              gold,
            )
          }
          if (i === 1) box(0, h * 0.65, d / 2 - 0.01, w, 0.027, 0.02, gold)
          if (i === 1)
            box(0, h * 0.55, d / 2 - 0.012, 0.145, 0.222, 0.021, gold)
          if (i > 0)
            put(
              new T.CircleGeometry(0.025, 12),
              0x28151b,
              0,
              h * 0.55,
              d / 2 + 0.001,
            )
        } else {
          front(
            'tracery',
            (i * (w - 0.175)) / 4,
            h / 2,
            d / 2 - 0.004,
            (w - 0.19) / 2 - 0.104,
            h - 0.37,
          )
          rod(i * 0.084, h / 2, d / 2 - 0.016, 0.016, 0.24, gold)
          for (const v of [-1, 1])
            jewel(i * 0.084, h / 2 + v * 0.121, d / 2 - 0.036, 0.034, gold)
        }
      }
  } else if (kind === 'tree') {
    rod(0, 0.28, 0, 0.12, 0.56, wood)
    for (let i = 0; i < 6; i++) {
      const r = w * (0.46 - 0.066 * i),
        y = h * (0.14 + i * 0.113)
      put(
        bough(r, h * (i === 5 ? 0.164 : 0.201), i),
        i % 2 ? 0x184d3a : 0x275c44,
        0,
        y,
        0,
      )
      for (let k = 0; k < 17; k++) {
        const a = (k * 2 * Math.PI) / 17 + 1.15 * i
        const length = r * (0.22 + 0.039 * Math.sin(3 * a))
        put(
          new T.OctahedronGeometry(1)
            .scale(0.087, 0.055, length)
            .rotateX(0.44)
            .translate(0, 0.134, r * 0.72)
            .rotateY(a),
          k % 2 ? 0x356a4a : 0x234f36,
          0,
          y,
          0,
        )
      }
      const count = 14 - i
      const garland = (u: number) => {
        const a = u * 2 * Math.PI + 0.87 * i,
          drip = 0.5 + 0.5 * Math.sin(4 * u * 2 * Math.PI)
        const reach = r * (0.84 + 0.103 * drip)
        return new T.Vector3(
          reach * Math.sin(a),
          y + 0.16 - 0.084 * drip,
          reach * Math.cos(a),
        )
      }
      cord(
        Array.from({ length: 41 }, (_, j) => garland(j / 40)),
        0.011,
        gold,
        40,
      )
      for (let k = 0; k < count; k++) {
        const a = garland(k / count)
        const col = ([gold, 0xda2537, 0xffdc88, 0x94cbe2] as const)[(k + i) % 4]
        put(
          new T.IcosahedronGeometry(0.046, 1).scale(1, 1.125, 1),
          col,
          a.x,
          a.y - 0.048,
          a.z,
        )
        jewel(a.x, a.y + 0.009, a.z, 0.017, 0xffde97)
      }
    }
    rod(0, h - 0.319, 0, 0.018, 0.29, gold)
    for (const a of [0, Math.PI / 2])
      put(star(0.164, 5).rotateY(a + 0.37), gold, 0, h - 0.167, 0)
    for (const i of [-1, 1]) {
      box(i * 0.239, 0.134, 0.28, 0.29, 0.268, 0.28, i > 0 ? red : blue)
      box(i * 0.239, 0.137, 0.28, 0.047, 0.274, 0.285, gold)
      box(i * 0.239, 0.1385, 0.28, 0.295, 0.277, 0.043, gold)
      for (const j of [-1, 1])
        put(
          new T.TorusGeometry(0.046, 0.012, 4, 10)
            .scale(1, 0.51, 1)
            .rotateZ(j * 0.48),
          gold,
          i * 0.239 + j * 0.038,
          0.307,
          0.28,
        )
    }
  } else if (kind === 'bath') {
    box(0, 0.019, 0, w, 0.038, d, 'ceramic')
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        oval(i * 0.56, 0.164, j * 0.193, 0.097, 0.14, 0.095, gold)
    put(
      turned(
        [
          [0, 0.166],
          [0.287, 0.166],
          [0.353, 0.216],
          [0.409, 0.412],
          [0.419, 0.652],
          [0.421, 0.708],
          [0.394, 0.725],
          [0.381, 0.694],
          [0.36, 0.417],
          [0.25, 0.224],
          [0, 0.224],
        ],
        48,
      ).scale(2.19, 1, 1),
      stone,
    )
    put(
      new T.TorusGeometry(0.416, 0.022, 7, 48)
        .rotateX(Math.PI / 2)
        .scale(2.19, 1, 1),
      gold,
      0,
      0.709,
      0,
    )
    put(
      new T.CircleGeometry(0.38, 48).rotateX(-Math.PI / 2).scale(2.19, 1, 1),
      0x8dc4db,
      0,
      0.65,
      0,
    )
    cord(
      [
        new T.Vector3(-0.885, 0.154, 0),
        new T.Vector3(-0.885, 0.84, 0),
        new T.Vector3(-0.827, 1.015, 0),
        new T.Vector3(-0.682, 1.01, 0),
        new T.Vector3(-0.632, 0.916, 0),
      ],
      0.03,
      gold,
      18,
    )
    put(
      new T.CylinderGeometry(0.017, 0.017, 0.24, 8).rotateX(Math.PI / 2),
      gold,
      -0.859,
      0.847,
      0,
    )
    for (const i of [-1, 1]) {
      rod(-0.859, 0.896, i * 0.11, 0.022, 0.132, gold)
      box(-0.859, 0.964, i * 0.11, 0.119, 0.019, 0.021, gold)
      jewel(-0.859, 0.979, i * 0.11, 0.025, 'ceramic')
    }
  } else if (kind === 'painting') {
    frame(0, 1.79, -0.011, w, 1.22, 0x264572)
    front('valley', 0, 1.79, 0.041, w - 0.114, 1.108)
  } else if (kind === 'telescope') {
    for (let i = 0; i < 3; i++)
      put(
        new T.CylinderGeometry(0.026, 0.032, 0.98, 8)
          .rotateZ(-0.265)
          .translate(-0.127, 0.48, 0)
          .rotateY(i * 2.0944),
        wood,
      )
    oval(0, 1, 0, 0.081, 0.113, 0.079, gold)
    const barrel = (offset: number, r: number, l: number, m: Surface) =>
      put(
        new T.CylinderGeometry(r, r, l, 16)
          .translate(0, offset, 0)
          .rotateX(1.13),
        m,
        0,
        1.166,
        0,
      )
    barrel(0, 0.084, 1.15, gold)
    barrel(0.13, 0.106, 0.54, blue)
    barrel(0.52, 0.123, 0.095, gold)
    barrel(0.574, 0.098, 0.009, 0x2b5172)
    for (const k of [-0.49, -0.36, -0.175, 0.01, 0.296, 0.424])
      barrel(k, k >= -0.175 ? 0.111 : 0.092, 0.019, gold)
    barrel(-0.577, 0.056, 0.073, 0x221c22)
    const joints = Array.from({ length: 4 }, (_, k) =>
      new T.Vector3(-0.111, 0.54, 0).applyAxisAngle(
        new T.Vector3(0, 1, 0),
        (k * 2 * Math.PI) / 3,
      ),
    )
    for (let k = 0; k < 3; k++)
      put(
        new T.TubeGeometry(
          new T.LineCurve3(joints[k], joints[k + 1]),
          1,
          0.012,
          6,
        ),
        gold,
      )
  } else if (kind === 'oven') {
    box(0, 0.58, -0.04, w, 1.16, d - 0.08, stone)
    frame(0, 0.56, d / 2 - 0.064, 0.92, 0.72, 0x211926)
    for (const i of [-1, 1]) {
      box(i * 0.391, 0.563, d / 2 - 0.011, 0.033, 0.571, 0.019, gold)
      rod(i * 0.288, 1.17, 0, 0.245, 0.02, 0x342832)
      pot(i * 0.288, 1.18, 0, 0.164)
    }
    for (let k = -3; k <= 3; k++)
      box(k * 0.096, 0.524, d / 2 - 0.011, 0.019, 0.328, 0.02, gold)
    box(0, 0.869, d / 2 - 0.011, 0.716, 0.038, 0.021, gold)
  } else {
    const height =
      kind === 'coffee' ? 0.425 : kind === 'nightstand' ? 0.59 : 0.79
    legs(height - 0.07)
    box(0, height - 0.123, 0, w - 0.09, 0.16, d - 0.088, wood)
    box(0, height - 0.081, 0, w, 0.036, d, gold)
    box(
      0,
      height - 0.0325,
      0,
      w,
      0.065,
      d,
      ['island', 'counter', 'vanity'].includes(kind) ? stone : 'oak',
      0.024,
    )
    if (kind === 'dinner') {
      box(0, height + 0.007, 0, 0.29, 0.014, d, red)
      for (const z of [-0.88, 0, 0.88])
        for (const i of [-1, 1]) {
          const x = i * 0.325
          rod(x, height + 0.014, z, 0.155, 0.028, 'ceramic')
          rim(x, height + 0.031, z, 0.142, 0.007, gold)
          rod(x, height + 0.033, z, 0.112, 0.006, white)
          put(
            new T.BoxGeometry(0.066, 0.017, 0.209).rotateY(i * 0.24),
            blue,
            x,
            height + 0.046,
            z,
          )
          rod(x, height + 0.059, z, 0.019, 0.01, gold)
          for (const side of [-1, 1]) {
            const a = z + i * side * 0.193
            box(x, height + 0.01, a, 0.212, 0.015, 0.015, gold)
            if (side === 1) {
              for (const j of [-1, 0, 1])
                box(
                  x - i * 0.114,
                  height + 0.013,
                  a + j * 0.012,
                  0.055,
                  0.008,
                  0.006,
                  gold,
                )
            } else
              box(x - i * 0.093, height + 0.013, a, 0.113, 0.011, 0.032, gold)
          }
          const gx = i * 0.247,
            gz = z - i * 0.265
          put(
            turned([
              [0.053, 0],
              [0.049, 0.01],
              [0.009, 0.021],
              [0.01, 0.113],
              [0.056, 0.153],
              [0.061, 0.217],
              [0.055, 0.217],
              [0.051, 0.158],
              [0, 0.132],
            ]),
            gold,
            gx,
            height,
            gz,
          )
          rod(gx, height + 0.186, gz, 0.055, 0.009, 0x681529)
        }
      vase(0, height + 0.014, 0)
      for (const z of [-0.74, 0.74]) candle(0, height + 0.014, z)
    } else if (kind === 'tea' || kind === 'coffee') {
      for (const i of [-1, 1])
        cup(i * (kind === 'tea' ? 0.213 : 0.302), height, 0.038, i)
      const z = kind === 'tea' ? -0.177 : -0.126
      put(
        turned([
          [0.069, 0],
          [0.117, 0.049],
          [0.119, 0.093],
          [0.075, 0.145],
          [0.07, 0.149],
          [0.061, 0.16],
          [0, 0.16],
        ]),
        'ceramic',
        0,
        height,
        z,
      )
      rod(0, height + 0.159, z, 0.071, 0.013, gold)
      jewel(0, height + 0.169, z, 0.015, gold)
      cord(
        [
          new T.Vector3(0.093, height + 0.053, z),
          new T.Vector3(0.14, height + 0.082, z),
          new T.Vector3(0.153, height + 0.146, z),
          new T.Vector3(0.193, height + 0.156, z),
        ],
        0.019,
        'ceramic',
        7,
      )
      put(
        new T.TorusGeometry(0.059, 0.012, 4, 14),
        gold,
        -0.121,
        height + 0.092,
        z,
      )
    } else if (kind === 'gallery' || kind === 'letters') {
      for (const i of [-1, 1]) {
        const x = i * w * 0.23,
          y = kind === 'gallery' ? 1.477 : 1.21,
          a = w * 0.392,
          b = kind === 'gallery' ? 1.02 : 0.54
        box(
          x,
          (y - b / 2 + 0.833) / 2,
          -0.146,
          0.088,
          y - b / 2 - 0.811,
          0.078,
          wood,
        )
        box(x, 0.827, -0.136, w * 0.34, 0.066, 0.165, gold)
        box(x, y - b / 2 - 0.02, -0.146, 0.204, 0.058, 0.094, gold)
        frame(x, y, -0.132, a, b, 'paper')
        front('mat', x, y, -0.079, a - 0.104, b - 0.104)
        for (const j of [-1, 1])
          for (const k of [-1, 1])
            put(
              star(0.042),
              gold,
              x + j * (a / 2 - 0.056),
              y + k * (b / 2 - 0.056),
              -0.081,
            )
        paper(i * w * 0.212, height, 0.081)
      }
      candle(0, height, 0.023)
    } else if (kind === 'vanity') {
      for (const i of [-1, 1])
        box(i * w * 0.31, 0.858, -d / 2 + 0.048, 0.055, 0.14, 0.073, gold)
      frame(0, 1.478, -d / 2 + 0.04, w * 0.71, 1.28, 0x94aec3)
      candle(0.53, height, 0.11)
      for (const i of [-1, 1])
        bottle(
          -0.469 + i * 0.089,
          height,
          0.034,
          i < 0 ? 0.065 : 0.047,
          i < 0 ? 0x196258 : 0x975066,
        )
      for (let k = 0; k < 3; k++)
        box(
          -0.04,
          height + 0.041 + k * 0.076,
          0.063,
          0.409,
          0.079,
          0.278,
          k === 1 ? blue : white,
          0.029,
        )
    } else if (kind === 'desk') {
      box(-0.095, height + 0.009, 0.03, 0.89, 0.018, 0.61, 'paper')
      for (let k = 0; k < 10; k++) {
        const a = k * 0.49
        put(
          new T.BoxGeometry(0.105, 0.005, 0.014).rotateY(-a),
          0x7b6441,
          -0.12 + 0.19 * Math.sin(a),
          height + 0.021,
          0.02 - 0.19 * Math.cos(a),
        )
      }
      rim(0.202, height + 0.024, 0.17, 0.077, 0.008, gold)
      put(
        new T.OctahedronGeometry(0.068).scale(0.45, 0.12, 1),
        blue,
        0.202,
        height + 0.026,
        0.17,
      )
      candle(-0.84, height, -0.17)
      for (let j = 0; j < 4; j++) {
        const x = 0.63 + 0.037 * Math.sin(j * 2),
          y = height + 0.038 + j * 0.077
        box(x, y, 0.033, 0.451, 0.077, 0.31, j % 2 ? 'bookCloth' : 'leather')
        box(x, y, 0.189, 0.431, 0.052, 0.009, 'paper')
        for (const i of [-1, 1])
          box(x + i * 0.179, y, 0.193, 0.016, 0.077, 0.011, gold)
      }
      put(
        turned([
          [0.065, 0],
          [0.071, 0.067],
          [0.037, 0.096],
          [0.04, 0.115],
          [0, 0.115],
        ]),
        blue,
        -0.74,
        height,
        0.179,
      )
      rim(-0.74, height + 0.114, 0.179, 0.038, 0.009, gold)
      put(
        new T.CylinderGeometry(0.007, 0.004, 0.359, 6).rotateZ(0.52),
        gold,
        -0.825,
        height + 0.239,
        0.179,
      )
      put(
        new T.OctahedronGeometry(1).scale(0.043, 0.151, 0.013).rotateZ(0.52),
        white,
        -0.896,
        height + 0.377,
        0.179,
      )
    } else if (kind === 'chart') {
      box(0, height + 0.011, 0, 0.71, 0.022, 0.49, blue)
      flat('heavens', 0, height + 0.025, 0, 0.703, 0.481)
      rim(0.19, height + 0.034, 0.014, 0.096, 0.007, gold)
      put(
        new T.OctahedronGeometry(0.077).scale(0.35, 0.108, 1),
        gold,
        0.19,
        height + 0.038,
        0.014,
      )
    } else if (kind === 'counter' || kind === 'island') {
      const count = kind === 'counter' ? 6 : 4
      for (let k = 0; k < count; k++) {
        const x = ((k + 0.5) * (w - 0.22)) / count - w / 2 + 0.11
        frame(x, 0.38, d / 2 - 0.08, (w - 0.22) / count - 0.015, 0.58, 'oak')
        oval(x, 0.54, d / 2 - 0.032, 0.03, 0.03, 0.03, gold)
      }
      box(0, 0.38, -d / 2 + 0.14, w - 0.19, 0.65, 0.063, wood)
      if (kind === 'counter') {
        // A walnut spice rack with a turned rail behind the pots.
        box(-1.156, height + 0.302, -0.337, 1.46, 0.597, 0.093, wood)
        for (let j = 0; j < 2; j++) {
          const shelf = height + 0.141 + 0.269 * j
          box(-1.156, shelf, -0.255, 1.502, 0.032, 0.207, wood)
          for (let k = 0; k < 6; k++) {
            const x = -1.754 + 0.239 * k
            rod(
              x,
              shelf + 0.111,
              -0.215,
              0.069,
              0.186,
              [0xc1a676, 0x6e3826, 0x6a7a39][(j + k) % 3],
            )
            rod(x, shelf + 0.217, -0.215, 0.073, 0.028, gold)
            box(x, shelf + 0.106, -0.146, 0.067, 0.065, 0.011, 'paper')
          }
        }
        pot(-1.34, height, 0.128, 0.213)
        pot(-0.694, height, 0.106, 0.172, false)
        for (let k = 0; k < 4; k++)
          bottle(
            0.201 + k * 0.204,
            height,
            -0.197,
            k % 2 ? 0.078 : 0.099,
            k % 2 ? 0x344f35 : 0x803a2a,
          )
        for (let k = 0; k < 6; k++)
          rod(1.438, height + 0.017 + k * 0.025, 0, 0.226, 0.027, 'ceramic')
        rim(1.438, height + 0.153, 0, 0.207, 0.009, gold)
      } else {
        box(-0.364, height + 0.025, 0, 1.195, 0.05, 0.655, 'oak', 0.02)
        oval(-0.481, height + 0.147, -0.018, 0.359, 0.147, 0.188, 0xc27a36)
        for (const j of [-1, 0, 1])
          put(
            new T.SphereGeometry(1, 10, 5)
              .scale(0.026, 0.029, 0.131)
              .rotateY(-0.42),
            0xffca79,
            -0.481 + j * 0.15,
            height + 0.272 - 0.016 * Math.abs(j),
            -0.018,
          )
        box(-0.446, height + 0.063, 0.238, 0.396, 0.017, 0.055, 'marble')
        box(-0.182, height + 0.071, 0.238, 0.211, 0.043, 0.057, wood)
        put(
          turned(
            [
              [0.112, 0],
              [0.243, 0.145],
              [0.223, 0.145],
              [0.091, 0.027],
              [0, 0.027],
            ],
            16,
          ),
          'ceramic',
          0.595,
          height,
          0.071,
        )
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI) / 3
          const x = 0.595 + (i === 6 ? 0 : 0.148 * Math.cos(a)),
            z = 0.071 + (i === 6 ? 0 : 0.148 * Math.sin(a)),
            y = height + (i === 6 ? 0.226 : 0.157)
          put(
            new T.IcosahedronGeometry(0.078, 1),
            i % 3 ? 0xb32b26 : 0x95a84e,
            x,
            y,
            z,
          )
          rod(x, y + 0.078, z, 0.006, 0.031, wood)
        }
        bottle(0.967, height, -0.28, 0.073, 0x296551)
      }
    } else if (kind === 'nightstand') {
      box(0, height - 0.176, 0, w - 0.11, 0.191, d - 0.1, wood)
      box(0, height - 0.182, d / 2 - 0.047, w - 0.16, 0.121, 0.039, 'oak')
      jewel(0, height - 0.179, d / 2 - 0.024, 0.026, gold)
      rod(0, height + 0.097, 0, 0.041, 0.194, gold, 0.099)
      rod(0, height + 0.266, 0, 0.097, 0.183, white, 0.152)
      rim(0, height + 0.176, 0, 0.151, 0.009, gold)
      rim(0, height + 0.35, 0, 0.101, 0.009, gold)
      oval(0, height + 0.384, 0, 0.035, 0.046, 0.035, gold)
    } else vase(0, height, 0)
  }
}

// Worker data contains baked local coordinates. The scene owns all materials.
// Untextured accents share one vertex-colored draw instead of one per pigment.
export function prepareFurniture(): FurnitureBatch[] {
  const bySurface = new Map<FurnitureBatch['surface'], T.BufferGeometry[]>()
  const emit: Emit = (g, m) => {
    if (m === wick) {
      g.deleteAttribute('uv')
      if (!bySurface.has('wick')) bySurface.set('wick', [])
      bySurface.get('wick')!.push(g)
      return
    }
    const key = typeof m === 'number' ? 'accents' : m
    if (typeof m === 'number') {
      const rgb = new T.Color(m)
      const colors = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
      g.deleteAttribute('uv')
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
    }
    if (!bySurface.has(key)) bySurface.set(key, [])
    bySurface.get(key)!.push(g)
  }
  for (const piece of layout) modelPiece(piece, emit)
  mantel(emit)
  const result: FurnitureBatch[] = []
  for (const [surface, parts] of bySurface)
    for (const geometry of staticBatches(parts))
      result.push({ surface, geometry: pack(geometry) })
  return result
}
