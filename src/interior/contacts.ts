import * as T from 'three'
import { layout } from './layout'

// A single static layer of feathered contact shadows. Sit just above the
// parquet or a rug that covers the footprint. No light or shadow-map pass.
export function contacts() {
  const vertices: number[] = [],
    colors: number[] = []
  const rugs = layout.filter(([kind]) => kind === 'rug')
  for (const [kind, x, y, z, w, d, , turn = 0] of layout) {
    if (['rug', 'painting', 'bath'].includes(kind)) continue
    const onRug = rugs.some(
      ([, a, b, c, u, v]) =>
        b === y && Math.abs(x - a) < u / 2 && Math.abs(z - c) < v / 2,
    )
    const plane = y + (onRug ? 0.024 : 0.013)
    const point = (u: number, v: number, opacity: number) => {
      const angle = (turn * Math.PI) / 2
      vertices.push(
        x + u * Math.cos(angle) + v * Math.sin(angle),
        plane,
        z + v * Math.cos(angle) - u * Math.sin(angle),
      )
      colors.push(0.011, 0.004, 0.008, opacity)
    }
    // Interpolate alpha from a graded centre to a clear, rounded perimeter.
    function patch(
      cx: number,
      cz: number,
      a: number,
      b: number,
      strength: number,
      round = false,
    ) {
      const edge = (k: number) => {
        const angle = (k * Math.PI) / 8
        const profile = (n: number) =>
          round ? n : Math.sign(n) * Math.pow(Math.abs(n), 0.47)
        point(
          cx + a * profile(Math.cos(angle)),
          cz + b * profile(Math.sin(angle)),
          0,
        )
      }
      for (let k = 0; k < 16; k++) {
        point(cx, cz, strength)
        edge(k + 1)
        edge(k)
      }
    }
    const low = [
      'wardrobe',
      'chest',
      'counter',
      'oven',
      'books',
      'bed',
      'cabinet',
    ].includes(kind)
    patch(
      0,
      0,
      w * 0.58 + 0.055,
      d * 0.58 + 0.055,
      low ? 0.73 : 0.41,
      kind === 'tree',
    )
    if (!low && kind !== 'tree' && kind !== 'telescope') {
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          patch(
            i * (w / 2 - 0.075),
            j * (d / 2 - 0.075),
            0.125,
            0.126,
            0.56,
            true,
          )
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  const mesh = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  )
  mesh.name = 'Residence • floor contact'
  mesh.renderOrder = -1
  return mesh
}
