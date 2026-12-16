import * as T from 'three'

export const gardenBeds = [
  [-11.7, 0],
  [-11.7, -5],
  [-8, -13.25],
  [-2.4, -13.3],
  [5, -13.2],
  [9.4, -13.15],
  [16.8, -12],
  [20.23, -10.8],
  [20.24, 9.8],
  [5.66, 10.56],
  [-5.6, -13.1],
]
// Folded leaf blades, flowers and needles share one double-sided vertex-color batch.
export function winterGarden(group: T.Group) {
  const positions: number[] = [],
    colors: number[] = []
  const { cos, sin } = Math
  let seed = 658
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  type P = [number, number, number]
  const palette = new Map<number, T.Color>()
  function triangle(a: P, b: P, c: P, tint: number) {
    const color = palette.get(tint) ?? new T.Color(tint)
    palette.set(tint, color)
    for (const p of [a, b, c]) {
      positions.push(...p)
      colors.push(color.r, color.g, color.b)
    }
  }
  function point([x, y, z]: P, angle: number, r: number, up: number): P {
    return [x + r * cos(angle), y + up, z + r * sin(angle)]
  }
  function blade(
    base: P,
    angle: number,
    r: number,
    h: number,
    w: number,
    bend: number,
    color: number,
  ) {
    const halfway = point(base, angle, r * 0.47, h * 0.55 + bend)
    const end = point(base, angle, r, h)
    for (const side of [-1, 1]) {
      const edge = point(halfway, angle + (side * Math.PI) / 2, w, -0.43 * w)
      triangle(base, edge, halfway, color)
      triangle(halfway, edge, end, color)
    }
  }
  function stem(start: P, end: P, angle: number) {
    const left = point(start, angle, 0.012, 0),
      right = point(end, angle, 0.012, 0)
    triangle(start, left, end, 0x81a445)
    triangle(end, left, right, 0x81a445)
  }
  function flower(center: P, r: number, white = false) {
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4
      blade(
        center,
        a,
        r * (1 - 0.047 * j),
        r * (0.12 + j * 0.056 + 0.17 * sin(a)),
        r * 0.29,
        r * 0.18,
        white ? 0xffedc5 : j % 2 ? 0xda1830 : 0xff4043,
      )
    }
    for (let j = 0; j < 4; j++)
      blade(center, j * 1.57, 0.22 * r, 0.56 * r, r * 0.13, 0, 0xffb837)
  }
  function arrangement(base: P, s: number, red: boolean, winter = false) {
    for (let i = 0; i < 56; i++) {
      const t = i / 56,
        a = i * 2.4
      const radius = (0.34 + 0.35 * t) * s
      const h = (0.94 - 1.16 * t + random() * 0.28) * s
      const start = point(base, a, 0.24 * s, 0)
      blade(
        start,
        a,
        radius,
        h,
        s * (0.07 + 0.053 * t),
        s * 0.24,
        [0x215b39, 0x3b8641, 0x699a47, 0x12533f, 0x85ac51][i % 5],
      )
      if (winter && i % 4 === 0)
        blade(
          point(start, a, 0.04, 0.022),
          a,
          radius * 0.84,
          h + 0.02,
          s * 0.062,
          s * 0.24,
          0xf6fbff,
        )
      if (i % 6 === 0) {
        stem(
          start,
          point(start, a, radius * 0.73, h * 0.82 + 0.18 * s),
          a + 1.57,
        )
        flower(
          point(start, a, radius * 0.73, h * 0.82 + 0.18 * s),
          s * (0.145 + 0.11 * random()),
          !red && i % 12 === 0,
        )
      }
    }
  }
  function palm(base: P, s: number) {
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4
      const r = s * (0.54 + 0.56 * random()),
        h = s * (0.21 + random() * 0.97)
      const arc = (t: number) =>
        point(base, a, r * t, h * t + s * 0.36 * sin(Math.PI * t))
      for (let j = 1; j <= 10; j++)
        stem(arc((j - 1) / 10), arc(j / 10), a + 1.57)
      for (let j = 1; j < 10; j++) {
        const t = j / 10
        for (const side of [-1, 1])
          blade(
            arc(t),
            a + side * 1.03,
            s * (0.13 + 0.23 * sin(t * 3.14)),
            s * (0.12 - 0.24 * t),
            0.052 * s,
            0.067 * s,
            j % 2 ? 0x387d41 : 0x689743,
          )
      }
    }
  }
  for (let j = 0; j < 16; j++) {
    if ([10, 11, 12, 13].includes(j)) continue
    const angle = (Math.PI * j) / 8
    const plant: P = [16.6 + 3.56 * sin(angle), 0.94, 4.5 + 3.56 * cos(angle)]
    arrangement(plant, 0.66, j % 3 !== 1)
    if (j % 2 === 1) palm([plant[0], 1.1, plant[2]], 1.13)
    if (j % 4 === 0) {
      const basket: P = [
        16.6 + 2.91 * sin(angle),
        3.01,
        4.5 + 2.91 * cos(angle),
      ]
      arrangement(basket, 0.39, true)
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4
        for (let v = 0; v < 10; v++)
          blade(
            point(basket, a, 0.29 + 0.043 * sin(v), -0.063 * v),
            a + sin(v * 4),
            0.137,
            -0.09,
            0.066,
            0.046,
            0x619738,
          )
      }
    }
  }
  palm([16.6, 1.5, 4.5], 2.11)
  for (const side of [-1, 1]) {
    const x = -5 + side * 2.33
    for (const z of [15.25, 17.75, 20, 22.25, 24.75]) {
      const y = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
      arrangement([x, y + 1.48, z], 0.51, true, true)
    }
    for (let j = 0; j < 62; j++) {
      const z = 14 + j * (12 / 61)
      const h = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
      const center: P = [
        x - side * 0.135,
        h + 0.73 - 0.16 * Math.abs(sin(((z - 14) * Math.PI) / 2.4)),
        z,
      ]
      for (let k = 0; k < 12; k++)
        blade(
          center,
          k * 2.4,
          0.135 + random() * 0.12,
          random() * 0.29 - 0.16,
          0.045,
          0.053,
          k % 3 ? 0x144033 : 0x326445,
        )
      if (j % 4 === 0)
        flower([center[0] - side * 0.125, center[1] + 0.015, z], 0.133)
    }
  }
  for (const [x, z] of gardenBeds) arrangement([x, 0.51, z], 0.81, true, true)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const m = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      roughness: 0.76,
      emissive: 0x0a1004,
    }),
  )
  m.name = 'Winter garden'
  m.receiveShadow = true
  group.add(m)
}
