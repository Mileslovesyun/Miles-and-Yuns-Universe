import * as T from 'three'
import { cut, prism, type Cutter } from './cut'
import { house, towers } from './walk'
import plates from './plates.json'

import { base, roofVolumes } from './roof'

export function linings(
  solid: (g: T.BufferGeometry, color: number) => void,
  masonry: number,
) {
  function fitted(g: T.BufferGeometry) {
    let rest = g.index ? g.toNonIndexed() : g
    for (const door of house.doors) {
      for (const volume of door.cutters) rest = cut(rest, volume).rest
    }
    solid(rest, masonry)
  }

  // Cover the ground-level perimeter recesses under the north bay and the
  // rotunda trim. Leave the stair opening and both spiral shafts clear.
  for (const [outline, ...holes] of plates[0].geometry) {
    const points = (ring: number[][]) =>
      ring.map(([x, z]) => new T.Vector2(x, -z))
    const shape = new T.Shape(points(outline))
    shape.holes = holes.map((ring) => new T.Path(points(ring)))
    const soffit = new T.ShapeGeometry(shape)
      .rotateX(-Math.PI / 2)
      .translate(0, 3.958, 0)
    const stair = prism(0.06, -2.1, 4.68, 4, 3.9, 4)
    const porch = prism(-5, 6.45, 2.26, 1.9, 3.9, 4)
    fitted(cut(cut(soffit.toNonIndexed(), stair).rest, porch).rest)
  }

  // The upper portions of the drums are independent shafts. Keep the full
  // enclosing walls, with a fitted taper over the last west spiral turn.
  const drums: Cutter[] = []
  for (const { x, z } of towers) {
    const west = x < 0
    const r = west ? 2.095 : 2.5
    const top = west ? 15.15 : 15.175
    const sides = 48
    const radius = r * Math.cos(Math.PI / sides)
    drums.push(
      prism(
        x,
        z,
        radius * 2,
        radius * 2,
        base - 0.05,
        top,
        Math.PI / sides,
        sides,
      ),
    )
    const shell = new T.CylinderGeometry(
      r,
      r,
      top - base,
      sides,
      1,
      true,
    ).translate(x, (top + base) / 2, z)
    fitted(shell)
    if (west) {
      const tip = 17.3
      const roof = new T.CylinderGeometry(
        1.37,
        r,
        tip - top,
        sides,
        1,
        true,
      ).translate(x, (tip + top) / 2, z)
      fitted(roof)
      fitted(
        new T.CircleGeometry(1.37, sides)
          .rotateX(Math.PI / 2)
          .translate(x, tip, z),
      )
    } else {
      // The original moving cap and glass remain the only roof over the deck.
      fitted(
        new T.CircleGeometry(r, sides)
          .rotateX(Math.PI / 2)
          .translate(x, top, z),
      )
    }
  }

  // Fit pitched undersides to the original roof directions. Trim the return
  // walls and slopes against all intersecting volumes so the ridge stair and
  // rear attic route stay open, with no wall across the split-level stair.
  const bodies = roofVolumes()
  // Close the attic at the real plate edges. Clip the knee walls against
  // the union of the roofs so they cannot project through the slate.
  const attic = plates.find((f) => f.level === 12.5)!
  for (const [ring] of attic.geometry) {
    if (!ring.some(([x]) => Math.abs(x) < 3)) continue
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [u, v] = ring[(i + 1) % ring.length]
      const length = Math.hypot(u - x, v - z)
      if (length < 0.005) continue
      let g = new T.BoxGeometry(length + 0.03, 3.69, 0.043)
        .rotateY(Math.atan2(z - v, u - x))
        .translate((x + u) / 2, 14.24, (z + v) / 2)
        .toNonIndexed()
      for (const { volume } of bodies) {
        if (!g.attributes.position.count) break
        const { part, rest } = cut(g, volume, true)
        if (part) solid(part, masonry)
        g = rest
      }
    }
  }
  const below = prism(0, 0, 50, 50, 0, base)
  for (const body of bodies) {
    let surface = cut(body.shell, below).rest
    for (const other of bodies) {
      if (other !== body) surface = cut(surface, other.volume).rest
    }
    for (const drum of drums) surface = cut(surface, drum).rest
    fitted(surface)
  }
}
