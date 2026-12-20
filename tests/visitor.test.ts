import { expect, it } from 'vitest'
import { PerspectiveCamera } from 'three'
import { Visitor } from '../src/navigation/visitor'
import { Residence } from '../src/interior/walk'
import { along, routeLength } from '../src/navigation/journey'

it('walks from the square to all castle stops and back with one camera', () => {
  const camera = new PerspectiveCamera(60, 16 / 9, 0.08, 800)
  const p = camera.position
  const visitor = new Visitor(),
    house = new Residence()
  house.ready = true
  p.copy(along(0))
  const { links, stops } = house.graph
  const reached = new Set<string>()
  let frames = 0,
    peak = 0
  function walk(x: number, z: number) {
    const dx = x - p.x,
      dz = z - p.z
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.047))
    for (let i = 0; i < n; i++) {
      const last = p.y
      visitor.advance(p, house, dx / n, dz / n)
      visitor.settle(p, 1 / 60, false)
      const offset = p.y - visitor.contact(p).y
      if (offset > 0.09001 || offset < -0.15001)
        throw Error('Eye exceeded the allowed stair margin')
      peak = Math.max(peak, Math.abs(last - p.y))
      frames++
    }
    if (Math.hypot(x - p.x, z - p.z) > 0.005)
      throw Error('Blocked at ' + [x, z] + ' from ' + p.toArray())
  }
  function approach(reverse = false) {
    for (let i = 0; i <= 1600; i++) {
      const pt = along(((reverse ? 1600 - i : i) * routeLength) / 1600)
      walk(pt.x, pt.z)
    }
  }
  function visit(id: keyof typeof stops) {
    reached.add(id)
    for (const { from, to, via } of links.filter((l) => l.from === id)) {
      for (const reverse of [false, true]) {
        const dest = stops[reverse ? from : to]
        for (const [x, z, door] of reverse ? [...via].reverse() : via) {
          walk(35 + x, z - 245)
          if (door) {
            const feet = visitor.contact(p)
            expect(house.near(feet)?.id).toBe(door)
            house.trigger(feet)
            for (let i = 0; i < 48; i++) {
              house.tick(1 / 60)
              visitor.settle(p, 1 / 60, false)
            }
          }
        }
        walk(35 + dest.x, dest.z - 245)
        expect(visitor.contact(p).y - 26.65).toBeCloseTo(dest.y, 3)
        if (!reverse) visit(to)
      }
    }
  }
  approach()
  walk(30, stops.porch.z - 245)
  visit('porch')
  approach(true)
  expect(reached.size).toBe(Object.keys(stops).length)
  expect(house.doors.every((d) => d.t === 0)).toBe(true)
  expect(p.distanceTo(along(0))).toBeLessThan(0.001)
  expect(peak).toBeLessThan(0.18)
  console.log({ frames, peak, stops: reached.size, returned: p.toArray() })
}, 60000)
