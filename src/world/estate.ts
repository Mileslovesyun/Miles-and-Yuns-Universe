import { winterGarden, gardenBeds } from './winterGarden'
import { winterLight } from './winterLight'
import { unwrap } from './masonry'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Each construction pass can be inspected against the approved GLB.
export function estate(model: T.Group) {
  const stage = Number(new URLSearchParams(location.search).get('stage') || 11)
  const { sin, cos, PI } = Math
  const stone = 0xf5debb,
    shadow = 0xab8873,
    iron = 0x302838,
    gold = 0xdca454,
    blue = 0x324971,
    snow = 0xf4faff,
    leaf = 0x154535,
    light = 0xffd786,
    wood = 0x532f29
  const batches = new Map<number, T.BufferGeometry[]>()
  let origin = new T.Matrix4()
  function at(x: number, z: number, a = 0) {
    origin = new T.Matrix4().makeRotationY(a).setPosition(x, 0, z)
  }
  function put(g: T.BufferGeometry, c: number) {
    const b = batches.get(c) || []
    b.push((g.index ? g.toNonIndexed() : g).applyMatrix4(origin))
    batches.set(c, b)
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
  ) {
    put(new T.BoxGeometry(w, h, d).translate(x, y, z), c)
  }
  function round(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    n = 32,
    top = r,
  ) {
    put(new T.CylinderGeometry(top, r, h, n).translate(x, y, z), c)
  }
  function beam(a: number[], b: number[], r: number, c: number) {
    const v = new T.Vector3(...a),
      u = new T.Vector3(...b),
      d = u.clone().sub(v)
    const g = new T.CylinderGeometry(r, r, d.length() + r * 0.3, 6)
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        d.normalize(),
      ),
    )
    put(g.translate(...u.lerp(v, 0.5).toArray()), c)
  }
  function edge(x: number, z: number, w: number, h: number, y: number) {
    for (const s of [-1, 1]) {
      const pts = [
        [x, y, z],
        [x + s * w * 0.74, h + (y - h) * 0.17, z],
        [x + s * (w + 0.35), h - 0.1, z],
      ]
      for (let i = 1; i < 3; i++) beam(pts[i - 1], pts[i], 0.153, shadow)
    }
    box(x, h, z, w * 2, 0.24, 0.24, shadow)
  }
  for (const [x, z, r, y] of [
    [-9.65, 4.6, 2.38, 15.2],
    [10.3, 4.4, 2.79, 15.32],
  ]) {
    at(x, z)
    for (const [h, rad, depth] of [
      [0.28, r + 0.26, 0.54],
      [0.72, r + 0.19, 0.28],
      [1.04, r + 0.13, 0.16],
      [y - 0.18, r + 0.54, 0.32],
      [y - 0.48, r + 0.41, 0.26],
      [y - 0.68, r + 0.31, 0.19],
      [x < 0 ? y - 2.45 : 11.1, r + 0.24, 0.22],
    ])
      round(0, h, 0, rad, depth, stone, 48)
  }
  at(0, 0)
  for (const [x, z, w, h, y] of [
    [0, 7.88, 3.2, 12.1, 18.6],
    [-5, 11.93, 2.55, 4.14, 6.03],
    [13.2, 3.39, 3.8, 10.3, 14.76],
  ])
    edge(x, z, w, h, y)
  at(1.2, -12.48, PI)
  edge(0, 0, 3.65, 11.65, 18.11)
  at(18.53, -1.55, PI / 2)
  edge(0, 0, 3.375, 10.14, 14.63)
  at(0, 0)
  for (const [x, z, w, h] of [
    [0, 7.4, 6.4, 12],
    [13.2, 3, 7.6, 10.3],
    [1.2, -12.07, 7.3, 11.6],
  ]) {
    for (const s of [-1, 1])
      box(x + s * (w / 2 - 0.14), h / 2, z, 0.36, h, 0.32, stone)
    for (const y of [0.43, 4.03, 8.55])
      box(x, y, z, w + 0.12, 0.22, 0.33, stone)
  }
  for (const [x, z, h] of [
    [3.95, 0.25, 18.2],
    [-4.9, -6.4, 17.6],
  ]) {
    box(x, h, z, 1.5, 0.32, 1.6, stone)
    box(x, h + 0.3, z, 1.16, 0.39, 1.28, iron)
    box(x, h + 0.59, z, 1.55, 0.23, 1.61, stone)
  }
  // Secondary forms
  const lamps: number[][] = []
  function glow(x: number, y: number, z: number, r: number) {
    const v = new T.Vector3(x, y, z).applyMatrix4(origin)
    lamps.push([...v.toArray(), r])
  }
  function arch(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: number,
    d: number,
  ) {
    const s = new T.Shape(),
      a = w / 2,
      b = h - w * 0.56
    s.moveTo(-a, 0)
    s.lineTo(a, 0)
    s.lineTo(a, b)
    s.quadraticCurveTo(a, h - 0.23 * w, 0, h)
    s.quadraticCurveTo(-a, h - 0.23 * w, -a, b)
    s.closePath()
    put(
      new T.ExtrudeGeometry(s, {
        depth: d,
        bevelEnabled: false,
        curveSegments: 7,
      }).translate(x, y, z),
      c,
    )
  }
  function windowBay(
    x: number,
    y: number,
    z: number,
    w = 1.1,
    h = 2.34,
    door = false,
  ) {
    arch(x, y - 0.1, z - 0.21, w + 0.48, h + 0.43, shadow, 0.32)
    arch(x, y - 0.06, z + 0.1, w + 0.36, h + 0.32, stone, 0.08)
    arch(x, y, z + 0.17, w + 0.12, h + 0.1, wood, 0.046)
    arch(x, y + 0.04, z + 0.21, w, h - 0.04, light, 0.025)
    box(x, y - 0.09, z + 0.1, w + 0.59, 0.17, 0.52, stone)
    glow(x, y + h * 0.52, z + 0.25, w * 2.1)
    if (stage >= 11 && w > 0.68) {
      const apex = y + h - w * 0.32
      put(
        new T.TorusGeometry(w * 0.118, 0.017, 5, 14).translate(
          x,
          apex,
          z + 0.268,
        ),
        gold,
      )
      for (const sign of [-1, 1]) {
        box(
          x + sign * w * 0.254,
          y + (h - w * 0.55) * 0.5,
          z + 0.249,
          0.023,
          h - w * 0.55,
          0.032,
          iron,
        )
      }
    }
    if (stage < 6) return
    const b = h - 0.55 * w
    const trim = Math.min(w * 0.047, 0.062)
    box(x, y + b * 0.5, z + 0.25, trim, b, 0.044, iron)
    for (const ht of [b * 0.53, b])
      box(x, y + ht, z + 0.25, w, 0.048, 0.047, iron)
    for (const s of [-1, 1]) {
      beam(
        [x + s * w * 0.46, y + b, z + 0.25],
        [x, y + h - 0.11 * w, z + 0.25],
        0.029,
        iron,
      )
      beam(
        [x, y + b, z + 0.25],
        [x + s * w * 0.32, y + b + 0.19 * w, z + 0.25],
        0.029,
        iron,
      )
      if (door) {
        box(
          x + s * w * 0.25,
          y + b * 0.49,
          z + 0.265,
          w * 0.466,
          b * 0.98,
          0.09,
          wood,
        )
        box(
          x + s * w * 0.25,
          y + b * 0.65,
          z + 0.318,
          w * 0.316,
          b * 0.52,
          0.035,
          light,
        )
        box(
          x + s * w * 0.25,
          y + b * 0.65,
          z + 0.344,
          0.044,
          b * 0.52,
          0.03,
          gold,
        )
        box(
          x + s * w * 0.25,
          y + b * 0.22,
          z + 0.32,
          w * 0.31,
          b * 0.26,
          0.036,
          shadow,
        )
        if (stage >= 11) {
          const mid = x + s * w * 0.25
          for (const [level, width, height] of [
            [0.65, 0.14, 0.235],
            [0.22, 0.13, 0.119],
          ]) {
            for (const side of [-1, 1])
              for (const dy of [-1, 1]) {
                beam(
                  [mid, y + b * (level + dy * height), z + 0.37],
                  [mid + w * width * side, y + b * level, z + 0.37],
                  0.019,
                  gold,
                )
              }
            orb(mid, y + b * level, z + 0.38, 0.055, gold)
          }
          for (const level of [0.12, 0.34, 0.91]) {
            box(
              x + s * w * 0.389,
              y + b * level,
              z + 0.365,
              w * 0.19,
              0.052,
              0.042,
              iron,
            )
            orb(x + s * w * 0.29, y + b * level, z + 0.37, 0.038, gold)
          }
        }
        round(x + s * 0.115, y + 1, z + 0.39, 0.043, 0.45, gold, 8)
      }
    }
    box(x, y + h + 0.176, z + 0.206, w * 0.16, 0.26, 0.11, stone)
  }
  function turret(x: number, z: number, r: number, left: boolean) {
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5
      at(x, z, a)
      const front = cos(a) > -0.01 || (left ? -1 : 1) * sin(a) > 0.55
      if (!front || (!left && j === 4)) continue
      if (j % 2 === 0 || j === 1 || j === 9) {
        for (const y of left ? [1.3, 4.76, 8.54] : [1.25, 6.44, 11.43]) {
          if (left && (j === 2 || (j === 1 && y < 4))) continue
          if (!left && ((j === 2 && y < 7) || (j === 9 && y > 10))) continue
          windowBay(
            0,
            y,
            r,
            left ? 0.8 : y > 10 ? 0.83 : 1.06,
            left ? 2.09 : 2.36,
          )
        }
      }
      if (left && j !== 2) windowBay(0, 13.22, 2.62, 0.46, 1.12)
    }
  }
  function dormer(x: number, z: number, y: number, a: number, w = 1.54) {
    at(x, z, a)
    box(0, y + 0.75, -0.75, w, 1.65, 1.56, stone)
    const s = new T.Shape()
    s.moveTo(-w / 2, 0)
    s.lineTo(w / 2, 0)
    s.lineTo(0, 1.2)
    s.closePath()
    put(
      new T.ExtrudeGeometry(s, { depth: 1.58, bevelEnabled: false }).translate(
        0,
        y + 1.54,
        -1.52,
      ),
      stone,
    )
    for (const sign of [-1, 1]) {
      const dx = w * 0.56
      put(
        new T.BoxGeometry(Math.hypot(dx, 1.28) + 0.13, 0.16, 1.91)
          .rotateZ(-sign * Math.atan2(1.28, dx))
          .translate((sign * dx) / 2, y + 2.18, -0.72),
        blue,
      )
    }
    windowBay(0, y + 0.15, 0.065, 0.71, 1.59)
  }
  if (stage >= 5) {
    turret(-9.65, 4.6, 2.38, true)
    turret(10.3, 4.4, 2.79, false)
    at(0, 0)
    for (const y of [0.78, 4.47, 9.02, 12.84])
      for (const s of [-1, 1])
        windowBay(0.64 * s, y, 7.41, 1, y > 12 ? 2.17 : 2.52)
    for (const x of [-6.1, -4.24])
      for (const y of [5.96, 8.14]) windowBay(x, y, 5.81, 0.87, 1.62)
    for (const j of [-1, 0, 1]) {
      const a = (j * PI) / 4
      at(5.38 + 2.5 * sin(a) * 0.85, 4.91 + 2.91 * cos(a) * 0.85, a)
      const offset = j === 0 ? 0.44 : 0.53
      windowBay(0, 0.4, offset, 1.14, 2.78)
      windowBay(0, 4.57, offset, 1.23, 3.13)
    }
    at(-5, 5.94)
    windowBay(0, 0.04, 0, 2.42, 3.4, true)
    for (const a of [-0.72, 0.66, 2.3, 3.8])
      dormer(-9.65 + sin(a) * 2.34, 4.6 + cos(a) * 2.34, 15.58, a, 1.29)
    dormer(-5.76, 5.41, 10.41, 0)
    dormer(5.68, 4.65, 10.86, 0)
    dormer(3.06, 3.78, 12.83, PI / 2)
    dormer(-3.08, 3.59, 12.8, -PI / 2)
    at(1.2, -12.08, PI)
    for (const y of [4.6, 8.15, 12.22])
      for (const x of [-1.14, 1.14]) windowBay(x, y, 0, 1.28, 2.35)
    for (const [x, z, a, span] of [
      [18.13, -1.55, PI / 2, 1.44],
      [-9.51, -0.5, -PI / 2, 1.72],
      [13.2, -8.71, PI, 1.72],
      [13.2, 3.01, 0, 1.56],
    ]) {
      at(x, z, a)
      for (const y of [0.84, 4.39, 7.62])
        for (const dx of [-span, span])
          if (z !== 3.01 || dx > 0) windowBay(dx, y, 0, 1.18, 2.12)
      windowBay(0, 10.73, 0, 1.2, 2.05)
    }
    at(0, -8.92, PI)
    for (const x of [-8.4, -6.05, 3.65, 6.17])
      for (const y of [0.9, 4.35, 7.72]) windowBay(x, y, 0, 1.06, 2.2)
    for (const x of [-3.6, 6.76]) dormer(x, -8.51, 11.18, PI)
    for (const a of [-0.6, 0, 0.6]) {
      at(1.2, -11, PI + a)
      windowBay(0, 0.28, 2.94, 1.07, 2.8, true)
    }
  }
  function orb(x: number, y: number, z: number, r: number, c: number) {
    put(new T.IcosahedronGeometry(r).translate(x, y, z), c)
  }
  function lantern(x: number, y: number, z: number, s = 1) {
    round(x, y, z, 0.14 * s, 0.4 * s, light, 6, 0.19 * s)
    round(x, y + 0.27 * s, z, 0.24 * s, 0.18 * s, iron, 6, 0.04 * s)
    round(x, y - 0.24 * s, z, 0.055 * s, 0.11 * s, iron, 6, 0.18 * s)
    orb(x, y + 0.4 * s, z, 0.06 * s, gold)
    for (const d of [-1, 1])
      beam(
        [x + d * 0.136 * s, y - 0.2 * s, z],
        [x + d * 0.175 * s, y + 0.2 * s, z],
        0.019 * s,
        iron,
      )
    glow(x, y, z, 2.7 * s)
  }
  function rail(w: number, y: number, z: number, festive = true) {
    box(0, y + 0.91, z, w, 0.064, 0.09, iron)
    box(0, y + 0.966, z, w, 0.054, 0.102, snow)
    box(0, y + 0.14, z, w, 0.06, 0.08, iron)
    const count = Math.ceil(w / 0.21)
    for (let i = 0; i <= count; i++) {
      const x = w * (i / count - 0.5)
      box(x, y + 0.46, z, 0.036, 0.92, 0.04, iron)
      if (i % 2 === 0) orb(x, y + 0.52, z, 0.071, gold)
    }
    if (!festive) return
    const loops = Math.ceil(w / 1.7)
    for (let i = 0; i <= count * 2; i++) {
      const t = i / (count * 2),
        x = (t - 0.5) * w,
        v = y + 0.91 - 0.26 * Math.abs(sin(t * loops * PI))
      orb(x, v, z + 0.07, 0.157, leaf)
      if (i % 4 === 0) orb(x, v + 0.101, z + 0.08, 0.088, snow)
      if (i % 2 === 0) {
        orb(x, v - 0.04, z + 0.207, 0.05, light)
        glow(x, v - 0.04, z + 0.23, 0.55)
      } else if (i % 3 === 0) orb(x, v, z + 0.2, 0.084, 0xab2021)
    }
  }
  function balcony(x: number, z: number, y: number, w: number, depth: number) {
    at(x, z)
    box(0, y - 0.14, 0, w, 0.27, depth, stone)
    box(0, y - 0.31, 0, w - 0.18, 0.12, depth - 0.07, shadow)
    rail(w, y, depth / 2)
    for (const s of [-1, 1]) {
      at(x, z)
      const dx = s * (w / 2 - 0.11)
      box(dx, y + 0.5, depth / 2, 0.19, 1, 0.19, stone)
      orb(dx, y + 1.07, depth / 2, 0.126, gold)
      beam(
        [dx, y - 0.26, depth / 2 - 0.16],
        [dx, y - 1, -depth * 0.5],
        0.134,
        shadow,
      )
      at(x + dx, z, (s * PI) / 2)
      rail(depth, y, 0, false)
    }
  }
  function pinnacle(x: number, y: number, z: number, h = 1) {
    round(x, y + h * 0.4, z, 0.084, h, gold, 8, 0.015)
    orb(x, y + 0.22 * h, z, 0.148, gold)
    orb(x, y + 0.61 * h, z, 0.082, gold)
  }
  if (stage >= 6) {
    balcony(0, 7.9, 8.82, 4.78, 1.19)
    balcony(0, 7.9, 4.18, 3.41, 1.15)
    balcony(-9.65, 6.96, 8.22, 2.98, 2.18)
    balcony(10.3, 7.09, 6.28, 3.12, 2.06)
    for (const y of [4.18, 8.84]) {
      at(5.38, 8.02)
      rail(2.37, y, 0)
      for (const s of [-1, 1]) {
        at(5.38 + s * 1.92, 6.96, s * 0.96)
        rail(2.55, y, 0)
      }
    }
    at(1.2, -11, PI)
    for (let j = -2; j <= 2; j++) {
      const a = PI + j * 0.52
      at(1.2 + 3.07 * sin(a), -11 + 3.07 * cos(a), a)
      rail(1.64, 4.32, 0)
    }
    for (const [x, z, y, r] of [
      [-9.65, 4.6, 15.21, 2.88],
      [10.3, 4.4, 15.37, 3.12],
      [-9.65, 4.6, 12.91, 2.62],
      [16.6, 4.5, 4, 4.53],
    ]) {
      at(x, z)
      if (r > 4) {
        for (const [h, c] of [
          [y, gold],
          [y + 0.1, snow],
        ])
          put(
            new T.TorusGeometry(r, 0.083, 7, 48)
              .rotateX(PI / 2)
              .translate(0, h, 0),
            c,
          )
      } else {
        round(0, y, 0, r + 0.09, 0.092, gold, 48)
        round(0, y + 0.099, 0, r + 0.108, 0.117, snow, 48)
      }
      for (let j = 0; j < 24; j++) {
        const a = (j * PI) / 12
        at(x + r * sin(a), z + r * cos(a), a)
        if (r < 4) box(0, y - 0.52, -0.108, 0.17, 0.85, 0.28, stone)
        orb(0, y - 0.16, 0.09, 0.069, light)
      }
    }
    at(0, 0)
    pinnacle(-9.65, 24, 4.6, 1.52)
    pinnacle(10.3, 21.33, 4.4, 1.42)
    for (const [x, z, w, h, y] of [
      [0, 7.93, 3.2, 12.1, 18.6],
      [-5, 11.96, 2.55, 4.14, 6.03],
      [13.2, 3.42, 3.8, 10.3, 14.76],
    ]) {
      pinnacle(x, y, z, 1.12)
      for (const s of [-1, 1]) {
        const a = [x, y + 0.08, z],
          b = [x + s * w * 0.74, h + (y - h) * 0.17 + 0.16, z],
          c = [x + s * (w + 0.35), h + 0.04, z]
        beam(a, b, 0.127, snow)
        beam(b, c, 0.139, snow)
        if (h > 6)
          box(x + s * 1.62, h + 0.92, z - 0.19, 0.127, 1.94, 0.3, shadow)
      }
    }
    for (const [x, z, y, depth] of [
      [0, 7.8, 18.56, 12.92],
      [-5, 11.8, 6, 5.9],
      [13.2, 3.3, 14.74, 12],
    ]) {
      beam([x, y, z], [x, y, z - depth], 0.097, snow)
      for (let j = 1; j < depth; j++) pinnacle(x, y, z - j, 0.48)
    }
    for (const s of [-1, 1]) {
      for (const z of [11.18, 6.21]) {
        const x = -5 + s * 2.18
        round(x, 1.93, z, 0.49, 3.34, stone, 16, 0.437)
        for (const y of [0.25, 0.72, 3.35, 3.57])
          round(x, y, z, 0.574, 0.163, shadow, 16)
        box(x, 0.31, z, 1.02, 0.62, 1.02, stone)
      }
      beam(
        [-5 + s * 2.19, 2.94, 11.84],
        [-5 + s * 2.19, 2.94, 11.3],
        0.05,
        iron,
      )
      for (const y of [10.82, 2.87])
        beam([s * 2.18, y, 7.8], [s * 2.18, y, 7.31], 0.05, iron)
      lantern(-5 + s * 2.19, 2.44, 11.84, 1.34)
      lantern(s * 2.21, 10.35, 7.76, 1.37)
      lantern(s * 2.15, 2.42, 7.76, 1.24)
    }
    for (const r of [1.82, 2.05]) {
      put(
        new T.TorusGeometry(r, 0.09, 7, 32, PI).translate(-5, 2.09, 11.62),
        stone,
      )
    }
    box(-5, 4.15, 12.04, 0.72, 0.87, 0.22, blue)
    pinnacle(-5, 3.92, 12.2, 0.52)
    lantern(-5, 3.03, 10.23, 1.47)
    beam([-5, 3.56, 10.23], [-5, 4.09, 10.23], 0.035, iron)
    for (let j = 0; j < 16; j++) {
      const a = (j * PI) / 8
      at(16.6, 4.5, a)
      box(0, 2.13, 4.5, 0.069, 3.85, 0.076, iron)
      box(0, 3.18, 4.428, 1.76, 0.067, 0.075, iron)
      for (const s of [-1, 1])
        beam([0, 3.13, 4.52], [s * 0.86, 3.88, 4.41], 0.035, iron)
      if (j % 2 === 0) {
        lantern(0, 2.36, 3.51, 1.42)
        beam([0, 2.85, 3.51], [0, 4.8, 3.51], 0.025, iron)
      }
      if (![10, 11, 12, 13].includes(j)) {
        round(0, 0.63, 3.56, 0.31, 0.62, 0x964c31, 14, 0.475)
        round(0, 0.91, 3.56, 0.49, 0.105, gold, 14)
        round(0, 0.42, 3.56, 0.36, 0.05, gold, 14)
        if (j % 4 === 0) {
          round(0, 2.89, 2.91, 0.125, 0.24, iron, 12, 0.31)
          round(0, 3.01, 2.91, 0.32, 0.045, gold, 12)
          for (const sign of [-1, 1])
            beam([sign * 0.29, 3.01, 2.91], [0, 4.1, 2.91], 0.013, gold)
          beam([0, 4.1, 2.91], [0, 5.41, 2.91], 0.017, iron)
        }
      }
    }
  }

  // Assemble
  if (stage >= 11) {
    at(0, 0)
    for (let i = 0; i <= 26; i++) {
      const a = (PI * i) / 26
      const pos = (r: number) => [-5 + r * cos(a), 2.09 + r * sin(a), 11.69]
      beam(pos(1.81), pos(2.06), 0.035, shadow)
      orb(-5 + 1.93 * cos(a), 2.09 + 1.93 * sin(a), 11.722, 0.052, gold)
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 39; i++) {
        const a = i * 0.28
        const x = -5 + sign * 2.18 + 0.462 * cos(a),
          y = 0.69 + i * 0.068,
          z = 11.18 + 0.462 * sin(a)
        orb(x, y, z, 0.107, leaf)
        if (i % 4 === 0)
          orb(x, y + 0.05, z + 0.09, 0.064, i % 8 === 0 ? gold : 0xab2021)
      }
      beam([-5, 4.61, 12.17], [-5 + sign * 0.37, 4.53, 12.17], 0.035, gold)
      beam(
        [-5 + sign * 0.37, 4.53, 12.17],
        [-5 + sign * 0.31, 3.98, 12.17],
        0.035,
        gold,
      )
      beam([-5 + sign * 0.31, 3.98, 12.17], [-5, 3.74, 12.17], 0.035, gold)
    }
    winterGarden(model)
    round(16.6, 0.71, 4.5, 0.63, 0.78, stone, 16, 0.92)
    round(16.6, 1.08, 4.5, 0.94, 0.12, gold, 16)
    round(16.6, 1.32, 4.5, 0.15, 0.52, wood, 9)
    for (const sign of [-1, 1]) {
      const x = -5 + sign * 2.33
      for (const z of [15.25, 17.75, 20, 22.25, 24.75]) {
        const y = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
        round(x, y + 1.09, z, 0.153, 0.21, iron, 10)
        round(x, y + 1.18, z, 0.18, 0.055, gold, 10)
        round(x, y + 1.32, z, 0.14, 0.29, iron, 10, 0.32)
        round(x, y + 1.47, z, 0.337, 0.067, gold, 12)
      }
      for (let i = 0; i <= 30; i++) {
        const z = 14 + i * 0.4,
          y = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
        const h = y + 0.73 - 0.16 * Math.abs(sin(((z - 14) * PI) / 2.4))
        orb(x - sign * 0.32, h, z, 0.053, i % 2 ? gold : light)
        if (i % 2 === 0) glow(x - sign * 0.37, h, z, 0.61)
      }
    }
    // Snow-capped extensions for the three new sides of the walk.
    for (const [x, z, w, d] of [
      [4, -17.5, 44, 5],
      [-17.5, -0.5, 1, 29],
      [24.5, -0.5, 3, 29],
    ]) {
      box(x, -12.7, z, w, 24.95, d, 0x777c90)
      box(x, -0.135, z, w, 0.27, d, snow)
    }
    for (const [x, z, angle, length] of [
      [4, -19.32, 0, 42.64],
      [-17.32, -2.76, PI / 2, 33.12],
      [25.32, -2.76, PI / 2, 33.12],
    ]) {
      at(x, z, angle)
      rail(length, 0, 0, false)
      const n = Math.ceil(length / 5.6)
      for (let j = 0; j <= n; j++) {
        if (angle && j === n) continue
        const u = length * (j / n - 0.5)
        box(u, 0.52, 0, 0.46, 1.04, 0.46, stone)
        box(u, 1.07, 0, 0.57, 0.12, 0.57, snow)
        lantern(u, 1.44, 0, 0.88)
      }
    }
    // Flat paving follows the same turning points as the collision test.
    for (const [x, z, w, d] of [
      [4.125, -17, 40.15, 2.1],
      [-15, -2.015, 1.9, 27.87],
      [23.25, -2.015, 1.9, 27.87],
      [4.125, 12.6, 40.15, 1.36],
    ]) {
      at(x, z)
      box(0, 0.012, 0, w, 0.029, d, 0xb8a89e)
      for (const side of [-1, 1]) {
        const along = w > d
        box(
          along ? 0 : side * (w / 2 - 0.08),
          0.03,
          along ? side * (d / 2 - 0.08) : 0,
          along ? w : 0.075,
          0.014,
          along ? 0.075 : d,
          shadow,
        )
      }
      const count = Math.ceil(Math.max(w, d) / 1.35)
      for (let i = 1; i < count; i++) {
        const t = i / count - 0.5
        box(
          w > d ? w * t : 0,
          0.027,
          w > d ? 0 : d * t,
          w > d ? 0.019 : w,
          0.006,
          w > d ? d : 0.019,
          shadow,
        )
      }
    }
    at(0, 0)
    // Light the planting beds at the quieter rear and side elevations.
    for (const [x, z] of gardenBeds) {
      round(x, 0.22, z, 0.63, 0.44, stone, 12, 0.73)
      round(x, 0.45, z, 0.735, 0.07, shadow, 12)
      round(x, 0.496, z, 0.74, 0.034, snow, 12)
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4
        const u = x + 0.57 * cos(a),
          v = z + 0.57 * sin(a)
        orb(u, 0.76, v, 0.041, light)
        glow(u, 0.76, v, 0.43)
      }
    }
    // Staggered wreath lights on the planted terraces.
    for (const [x, z, h] of [
      [-9, 10, 3.6],
      [-1.46, 10.29, 2.27],
      [8.08, 10, 3.4],
      [12, 10, 3.8],
      [2.32, 10, 2.31],
      [-12, 24, 6.8],
      [-13, 30, 9.4],
      [21.5, 26, 5],
      [-11.7, 9.65, 5],
      [-19, 11, 7],
      [-18.9, 4.7, 8],
      [20.7, 17, 6],
      [19.87, -3, 8],
    ]) {
      for (let i = 0; i < h * 9; i++) {
        const t = 0.12 + (0.79 * i) / (h * 9),
          a = i * 2.4
        const r = h * (0.205 - 0.183 * t)
        const p = x + cos(a) * r,
          q = (z < 14 ? 0 : -5) + t * h,
          u = z + sin(a) * r
        orb(p, q, u, 0.046, light)
        if (i % 2 === 0) glow(p, q, u, 0.84)
      }
    }
    for (const [x, z, width] of [
      [-12.54, 13.8, 9.56],
      [11.52, 13.8, 27.6],
    ]) {
      at(x, z)
      rail(width, 0, 0, false)
      for (let j = 0; j <= 6; j++) {
        const a = width * (j / 6 - 0.5)
        box(a, 0.5, 0, 0.33, 1, 0.33, stone)
        box(a, 1, 0, 0.48, 0.17, 0.48, snow)
        if (j % 2 === 0 && j > 0 && j < 6) lantern(a, 1.39, 0, 0.95)
      }
    }
    at(0, 0)
    for (const [x, z, y, height] of [
      [-9.65, 4.6, 15.35, 5],
      [10.3, 4.4, 15.5, 5],
    ]) {
      for (let j = 0; j < 36; j++) {
        const a = (j * PI) / 18
        const r = x > 0 ? 2.96 : 2.74
        if (x > 0) {
          const s = sin(j * 19.12) * 0.86 + 0.09
          const d = r * Math.sqrt(1 - s * s)
          orb(
            x + d * cos(a),
            y + height * Math.abs(s),
            z + d * sin(a),
            0.063,
            light,
          )
        }
        put(
          new T.IcosahedronGeometry(0.33, 1)
            .scale(1, 0.55 + 0.25 * sin(j * 13), 1)
            .translate(x + r * sin(a), y + 0.17, z + r * cos(a)),
          snow,
        )
      }
    }
    // Lying drifts taper uphill, with a clear run of visible slate between them.
    for (const side of [-1, 1])
      for (const [x, z, h, w, slope, length] of [
        [0, 7.65, 12.1, 3.2, 1.77, 12.25],
        [-5, 11.57, 4.14, 2.55, 0.61, 5.26],
        [13.2, 3.1, 10.3, 3.8, 0.94, 11.3],
      ]) {
        for (let i = 0; i < length * 3; i++) {
          const t = i / 3
          const b =
            0.36 +
            0.27 * sin(t * 1.45) +
            0.14 * cos(t * 3.95) +
            0.29 * Math.max(0, sin(t * 2.63))
          const dx = w * 0.74 - b * 0.25
          const y = h + 0.2 + slope * (w - dx)
          put(
            new T.IcosahedronGeometry(1, 1)
              .scale(b, 0.125, 0.48)
              .rotateZ(-side * Math.atan(slope))
              .translate(x + dx * side, y, z - t),
            snow,
          )
        }
      }
  }
  if (stage >= 6) {
    at(0, 0)
    for (const sign of [-1, 1]) {
      const x = -5 + sign * 2.33
      for (const z of [14, 16.5, 19, 21, 23.5, 26]) {
        const y = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
        box(x, y + 0.5, z, 0.54, 1, 0.54, stone)
        box(x, y + 1, z, 0.68, 0.12, 0.68, snow)
        lantern(x, y + 1.34, z)
      }
      for (const [z, y, d] of [
        [14, 0, 5],
        [19, -2.5, 2],
        [21, -2.5, 5],
      ]) {
        const end = d === 2 ? y : y - 2.5
        beam([x, y + 0.88, z], [x, end + 0.88, z + d], 0.105, stone)
        beam([x, y + 0.99, z], [x, end + 0.99, z + d], 0.078, snow)
        for (let i = 0.25; i < d; i += 0.41)
          round(x, 0.67 + y + ((end - y) * i) / d, z + i, 0.07, 0.5, stone, 8)
      }
      const u = -5 + sign * 3.8
      box(u, -3.92, 54, 0.51, 0.14, 36, snow)
      for (let z = 36; z <= 72; z += 6) {
        box(u, -4.19, z, 0.61, 1.62, 0.61, stone)
        box(u, -3.39, z, 0.74, 0.16, 0.74, snow)
        lantern(u, -2.95, z, 1.3)
      }
      for (let z = 42; z < 72; z += 12) {
        const ring = new T.TorusGeometry(4.83, 0.25, 6, 24, PI)
        put(ring.rotateY(PI / 2).translate(u, -13, z), stone)
      }
    }
    for (let i = 0; i < 88; i++) {
      const a = (i * PI) / 44
      put(
        new T.DodecahedronGeometry(0.37)
          .scale(1.16, 0.73, 1)
          .translate(10.2 + 7.9 * sin(a), -4.97, 23.8 + 6.2 * cos(a)),
        snow,
      )
    }
    for (const [x, z] of [
      [5.4, 24],
      [14.8, 23.7],
    ]) {
      round(x, -4.9, z, 1.42, 0.18, snow, 16)
      for (let i = 0; i < 9; i++) {
        const h = i === 0 ? 2.91 : 1 + sin(i * 7) ** 2,
          a = i * 2.4
        const g = new T.CylinderGeometry(0.255, 0.185, h * 0.62, 5).translate(
          0,
          h * 0.31,
          0,
        )
        const tip = new T.ConeGeometry(0.255, h * 0.38, 5).translate(
          0,
          h * 0.81,
          0,
        )
        for (const part of [g, tip])
          put(
            part
              .rotateZ(i === 0 ? 0 : 0.39)
              .rotateY(a)
              .translate(
                x - (i ? 0.68 : 0) * cos(a),
                -4.83,
                z + (i ? 0.68 : 0) * sin(a),
              ),
            0xade4ff,
          )
        orb(x + cos(a), -4.69, z + sin(a), 0.128, light)
      }
      glow(x, -4.25, z + 0.45, 4)
    }
    // Snow banks at the eaves, with gaps exposing slate.
    for (const s of [-1, 1]) {
      for (const [cx, front, length, r, y] of [
        [0, 7.84, 13.24, 3.46, 12.21],
        [-5, 11.8, 6.18, 2.71, 4.27],
        [13.2, 3.26, 12.22, 4, 10.45],
      ]) {
        for (let j = 0; j < length; j += 0.34) {
          const b = 0.21 + 0.14 * sin(j * 1.5) + 0.05 * sin(j * 9)
          put(
            new T.IcosahedronGeometry(1, 1)
              .scale(0.49, b, 0.43)
              .translate(cx + s * r, y, front - j - 0.24),
            snow,
          )
        }
      }
    }
    for (const [x, z, r, y] of [
      [-9.65, 4.6, 2.68, 15.64],
      [10.3, 4.4, 3.05, 15.51],
      [16.6, 4.5, 4.43, 4.1],
    ]) {
      for (let j = 0; j < 54; j++) {
        const a = (j * PI) / 27
        put(
          new T.IcosahedronGeometry(0.33)
            .scale(1, 0.49 + 0.24 * sin(5 * a), 1)
            .translate(x + r * sin(a), y, z + r * cos(a)),
          snow,
        )
      }
    }
  }
  if (stage >= 9) winterLight(model, lamps)
  for (const [color, geos] of batches) {
    const m = new T.Mesh(
      mergeGeometries(geos),
      new T.MeshStandardMaterial({ color }),
    )
    if (color === blue) {
      m.material.name = 'Slate blue'
      m.geometry = unwrap(m.geometry, 'dormer_slate')
    }
    if (stage >= 9 && color === light) {
      m.material.emissive.set(0xff952e)
      m.material.emissiveIntensity = 1.13
      m.material.color.set(0xb67d43)
      m.material.roughness = 0.18
      m.material.onBeforeCompile = (s) => {
        s.vertexShader =
          'varying vec3 wall;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nwall=position;',
          )
        s.fragmentShader =
          'varying vec3 wall;\n' +
          s.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            '#include <emissivemap_fragment>\nfloat flame=.5+.5*sin(wall.x*1.43+wall.z*1.3+wall.y*.83); totalEmissiveRadiance *= mix(vec3(.52,.32,.24),vec3(1.29,1.36,1.64),flame)*(.88+.31*sin(wall.y*2.8)+.13*cos(wall.z*1.75+wall.x));',
          )
      }
    }
    m.castShadow = m.receiveShadow = true
    model.add(m)
  }
}
