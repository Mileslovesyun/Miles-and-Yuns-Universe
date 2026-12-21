import * as T from 'three'
import { wick } from './fixtures'
import { fittings } from './suites'
import { star } from './ornament'

// Clip the decorations to the existing masonry's contact envelope. The
// projecting stone has its top at 1.6775. Both fires use the same local axis.
export function mantel(emit: (g: T.BufferGeometry, c: number) => void) {
  for (const f of fittings) {
    if (f.kind !== 'hearth') continue
    const pine = 0x164733,
      scarlet = 0xad2032,
      gold = 0xe9ac47
    function put(
      g: T.BufferGeometry,
      x: number,
      y: number,
      z: number,
      c: number,
    ) {
      const part = g.index ? g.toNonIndexed() : g
      part.translate(x, y, z).rotateY(f.angle).translate(f.x, f.y, f.z)
      part.computeVertexNormals()
      emit(part, c)
    }
    const bough = (x: number, y: number, z: number, i: number) => {
      for (const side of [-1, 1]) {
        put(
          new T.OctahedronGeometry(1)
            .scale(0.135, 0.048, 0.044)
            .rotateZ(side * 0.42),
          x,
          y + side * 0.027,
          z,
          i % 3 ? pine : 0x2c6246,
        )
      }
      if (!(i % 3))
        put(
          new T.IcosahedronGeometry(0.028),
          x,
          y,
          z + 0.025,
          i % 2 ? scarlet : gold,
        )
    }
    // Two swags hang from three rosettes at the lip of the mantel.
    for (let i = -20; i <= 20; i++) {
      const x = i * 0.066,
        y = 1.716 - 0.176 * Math.abs(Math.sin((i * Math.PI) / 20))
      bough(x, y, 0.704, i)
    }
    for (const x of [-1.32, 0, 1.32]) {
      put(new T.BoxGeometry(0.044, 0.09, 0.129), x, 1.69, 0.671, gold)
      put(star(0.104), x, 1.708, 0.734, gold)
    }
    put(new T.BoxGeometry(0.047, 0.072, 0.136), 0, 3.36, 0.18, gold)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = side * (0.858 + i * 0.173),
          h = 0.204 + (i === 1 ? 0.197 : i * 0.026)
        put(
          new T.CylinderGeometry(0.065, 0.079, 0.08, 10),
          x,
          1.717,
          0.417,
          gold,
        )
        put(
          new T.CylinderGeometry(0.042, 0.043, h, 10),
          x,
          1.756 + h / 2,
          0.417,
          0xffedd2,
        )
        put(
          new T.OctahedronGeometry(1).scale(0.022, 0.049, 0.022),
          x,
          1.8 + h,
          0.417,
          wick,
        )
      }
    }
    // Keep the existing snowflake visible through a wreath of fir tips.
    put(new T.TorusGeometry(0.59, 0.053, 5, 40), 0, 2.77, 0.237, pine)
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20
      const x = 0.592 * Math.cos(a),
        y = 2.77 + 0.592 * Math.sin(a)
      put(
        new T.OctahedronGeometry(1)
          .scale(0.066, 0.144, 0.068)
          .rotateZ(a + 0.41),
        x,
        y,
        0.269,
        i % 2 ? 0x2b6042 : pine,
      )
      if (i % 2 === 0)
        put(
          new T.IcosahedronGeometry(0.042),
          x,
          y,
          0.333,
          i % 4 ? gold : scarlet,
        )
    }
    for (const i of [-1, 1]) {
      put(
        new T.ConeGeometry(0.105, 0.182, 9).rotateZ(i * Math.PI * 0.46),
        i * 0.098,
        2.17,
        0.337,
        scarlet,
      )
      put(
        new T.BoxGeometry(0.077, 0.29, 0.025).rotateZ(i * 0.41),
        i * 0.084,
        2.056,
        0.307,
        scarlet,
      )
    }
    put(new T.IcosahedronGeometry(0.077, 1), 0, 2.17, 0.36, gold)
  }
}
