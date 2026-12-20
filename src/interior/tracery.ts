import * as T from 'three'
import { passages, libraryNiche } from './walk'

// Generate both faces from the same pointed profile. The opening is full
// width to spring height. The inner bead projects 4 mm above the spring line.
export function pointedHeads(
  solid: (geometry: T.BufferGeometry, color: number) => void,
  stone: number,
  oak: number,
  shadow: number,
) {
  for (const { x, z, y, top, width, alongX } of passages) {
    const half = width / 2
    const height = top - y
    const spring = Math.min(2.22, height - 0.53)
    const rise = Math.min(half * 1.12, height - spring - 0.14)
    const place = (g: T.BufferGeometry, color: number) =>
      solid(g.rotateY(alongX ? 0 : -Math.PI / 2).translate(x, y, z), color)
    function arc(path: T.Shape, offset: number, reverse: boolean) {
      const r = half + offset
      const crown = spring + rise + offset
      const sign = reverse ? -1 : 1
      path.quadraticCurveTo(-sign * r, spring + rise * 0.56, 0, crown)
      path.quadraticCurveTo(sign * r, spring + rise * 0.56, sign * r, spring)
    }
    function extrude(profile: T.Shape, depth: number, color: number) {
      const relief = new T.ExtrudeGeometry(profile, {
        depth, curveSegments: 12, bevelEnabled: false,
      })
      place(relief.translate(0, 0, -depth / 2), color)
    }
    const library = x === libraryNiche.x && z === libraryNiche.z
    const head = new T.Shape()
    head.moveTo(-half, spring)
    arc(head, 0, false)
    if (library) {
      const left = libraryNiche.left - x, right = libraryNiche.right - x
      head.lineTo(half, 0)
      head.lineTo(right, 0)
      head.lineTo(right, height)
      head.lineTo(left, height)
      head.lineTo(left, 0)
      head.lineTo(-half, 0)
    } else {
      head.lineTo(half, height)
      head.lineTo(-half, height)
    }
    head.closePath()
    extrude(head, 0.14, stone)

    // Three stepped mouldings with a narrow recessed shadow line.
    for (const [inside, outside, depth, color] of [
      [-0.004, 0.035, 0.186, oak],
      [0.035, 0.055, 0.163, shadow],
      [0.055, 0.119, 0.204, oak],
    ]) {
      const band = new T.Shape()
      band.moveTo(-half - inside, spring)
      arc(band, inside, false)
      band.lineTo(half + outside, spring)
      arc(band, outside, true)
      band.closePath()
      extrude(band, depth, color)
    }
    for (const sign of [-1, 1]) {
      const axis = sign * (half + 0.092)
      for (const face of [-1, 1]) {
        const shaft = new T.CylinderGeometry(0.046, 0.05, spring - 0.35, 12)
        place(shaft.translate(axis, spring / 2 + 0.065, face * 0.064), stone)
      }
      for (const [base, height, width, depth, color] of [
        [0.01, 0.19, 0.18, 0.245, stone],
        [0.20, 0.04, 0.155, 0.232, oak],
        [spring - 0.11, 0.045, 0.156, 0.236, shadow],
        [spring - 0.065, 0.065, 0.18, 0.255, stone],
      ]) {
        const cap = new T.BoxGeometry(width, height, depth)
        place(cap.translate(axis, base + height / 2, 0), color)
      }
    }
    if (library) {
      // The recess opens toward the library on the north. Keep the shelves behind
      // the wall plane and leave the route along the north face clear.
      place(new T.BoxGeometry(width, height, 0.05).translate(0, height / 2, 0.25), shadow)
      for (const side of [-1, 1])
        place(new T.BoxGeometry(0.05, spring, 0.29)
          .translate(side * (half - 0.025), spring / 2, 0.08), oak)
      for (const level of [0.12, 0.49, 0.86, 1.23, 1.60, 1.97])
        place(new T.BoxGeometry(width - 0.1, 0.05, 0.31)
          .translate(0, level, 0.07), oak)
    }
  }
}
