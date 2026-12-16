import * as T from 'three'
import { masses } from './layout'

// Each whorl shares an interior crown, with asymmetric tips and snow on the upper faces.
export function grove(scene: T.Scene) {
  const trees = masses.filter((m) => m.part === 'Fir' && m.x)
  for (const nearby of [true, false]) {
    const group = trees.filter((m) => Math.hypot(m.x, m.z) < 39 === nearby)
    const geo = firGeometry(nearby)
    const mesh = new T.InstancedMesh(
      geo,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
      group.length,
    )
    const pose = new T.Object3D()
    group.forEach((p, i) => {
      pose.position.set(p.x, 0, p.z)
      pose.rotation.y = i * 2.43
      pose.scale.set(p.w, p.h, p.w)
      pose.updateMatrix()
      mesh.setMatrixAt(i, pose.matrix)
    })
    mesh.castShadow = nearby
    mesh.receiveShadow = true
    scene.add(mesh)
  }
}

export function firGeometry(nearby: boolean) {
  const points: number[] = [],
    colors: number[] = []
  const tri = (a: number[], b: number[], c: number[], tint: string) => {
    points.push(...a, ...b, ...c)
    const color = new T.Color(tint)
    for (let i = 0; i < 3; i++) colors.push(...color.toArray())
  }
  const layers = nearby ? 11 : 6
  for (let i = 0; i < layers; i++) {
    const t = i / layers,
      n = (nearby ? 23 : 12) - i
    const r = 0.49 * (1 - t * 0.94),
      y = 0.1 + t * 0.83
    for (let j = 0; j < n; j++) {
      const a = ((j + i * 0.37) * 2 * Math.PI) / n
      const p = (angle: number, ratio: number, height: number) => [
        Math.sin(angle) * r * ratio,
        height,
        Math.cos(angle) * r * ratio,
      ]
      const tip = p(
        a,
        0.92 + 0.08 * Math.sin(i + j * 18),
        y + 0.023 * Math.cos(i + j * 4),
      )
      const left = p(a - 4 / n, 0.68, y + 0.044),
        right = p(a + 4 / n, 0.68, y + 0.044)
      const center = p(a, 0, Math.min(1, y + 0.28)),
        top = p(a, 0.61, y + 0.098)
      const tint = ['#214741', '#356056', '#224944'][(i + j) % 3]
      tri(tip, right, top, tint)
      tri(tip, top, left, tint)
      tri(left, top, center, nearby ? tint : '#e6edff')
      tri(top, right, center, nearby ? tint : '#e6edff')
      if (nearby && Math.sin(j * 13.4 + i * 7.7) > -0.77) {
        // Rounded cross sections of snow taper before the lowered branch tip.
        const sections: number[][][] = []
        const length = 0.76 + 0.12 * Math.sin(i * 2.73 + j * 7.14)
        for (let k = 0; k <= 4; k++) {
          const t = k / 4
          const depth = 0.18 + (length - 0.18) * t
          const base =
            depth < 0.61
              ? center[1] + ((top[1] - center[1]) * depth) / 0.61
              : top[1] + ((tip[1] - top[1]) * (depth - 0.61)) / (0.94 - 0.61)
          const width = (0.31 + 0.69 * Math.sin(Math.PI * t)) * (3.65 / n)
          sections.push(
            [-1, 0, 1].map((side) =>
              p(
                a + width * side,
                depth,
                base +
                  0.013 +
                  (0.014 + 0.024 * Math.sin(t * Math.PI)) * (1 - side * side) -
                  Math.abs(side) * 0.031,
              ),
            ),
          )
          if (!k) continue
          for (let side = 0; side < 2; side++) {
            const last = sections[k - 1],
              next = sections[k]
            tri(last[side], next[side], next[side + 1], '#e6f0ff')
            tri(last[side], next[side + 1], last[side + 1], '#e6f0ff')
          }
        }
        const end = sections[4]
        const nose = p(a, length + 0.046, end[1][1] - 0.031)
        tri(end[0], nose, end[1], '#e6f0ff')
        tri(end[1], nose, end[2], '#e6f0ff')
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}
