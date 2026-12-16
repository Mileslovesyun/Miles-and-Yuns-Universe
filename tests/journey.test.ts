import { expect, it } from 'vitest'
import { journeyView, routeLength } from '../src/navigation/journey'
import { clear, groundLevel, move } from '../src/navigation/walk'
it('guides visitors across the whole world and back within walkable space', () => {
  for (const direction of [1, -1]) {
    const pos = {
      x: direction === 1 ? 0 : 30,
      z: direction === 1 ? 18 : -232.4,
    }
    for (let i = 0; i <= 1200; i++) {
      const { p, target } = journeyView(
        ((direction === 1 ? i : 1200 - i) * routeLength) / 1200,
        direction,
      )
      if (!clear(p.x, p.z)) throw Error('Blocked at ' + p.toArray())
      move(pos, p.x - pos.x, p.z - pos.z)
      expect(pos.x).toBeCloseTo(p.x, 3)
      expect(pos.z).toBeCloseTo(p.z, 3)
      expect(p.y - groundLevel(p.x, p.z)).toBeCloseTo(1.65, 3)
      expect(target.distanceTo(p)).toBeGreaterThan(1)
    }
  }
})
