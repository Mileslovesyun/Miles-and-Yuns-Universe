import { it, expect } from 'vitest'
import { Vector3, BoxGeometry } from 'three'
import { Residence } from '../src/interior/walk'
import { cut, prism } from '../src/interior/cut'
it('can split a backing without losing attributes', () => {
  const original = new BoxGeometry(5, 4, 0.2).toNonIndexed()
  const { rest, part } = cut(original, prism(0, 0, 1, 1, -1, 1), true)
  expect(rest.attributes.position.count).toBeGreaterThan(0)
  expect(part?.attributes.position.count).toBe(part?.attributes.normal.count)
  expect(part!.attributes.position.count).toBeGreaterThan(0)
})
function visitor() {
  const h = new Residence()
  h.ready = true
  const p = new Vector3(30, 26.65, -232.4)
  function go(x: number, z: number, y: number) {
    h.travel(p, x + 35 - p.x, z - 245 - p.z)
    const end = [p.x - 35, p.z + 245, p.y - 26.65]
    expect(
      end.map((q) => Number(q.toFixed(4))),
      JSON.stringify({ x, z, y }),
    ).toEqual([x, z, y])
  }
  return { h, p, go }
}
it('walks through a real portal from the porch and blocks closing on a visitor', () => {
  const { h, p, go } = visitor()
  h.travel(p, 0, -10)
  expect(p.z).toBeGreaterThan(-238.4)
  h.trigger(p)
  h.tick(1)
  expect(h.doors[0].t).toBe(1)
  go(-5, 6.2, 0.035)
  h.trigger(p)
  expect(h.doors[0].target).toBe(1)
  go(-5, 2, 0)
  go(-5, 8, 0)
})
it('crosses both stair landings and descends back to ground', () => {
  const { h, p, go } = visitor()
  go(-5, 7.3, 0)
  h.trigger(p)
  h.tick(1)
  go(-5, -1.1, 0)
  go(1.65, -1.1, 2.075)
  go(1.65, -3.1, 2.075)
  go(-3, -3.1, 4.15)
  go(-3, -1.1, 4.15)
  go(1.65, -1.1, 6.475)
  go(1.65, -3.1, 6.475)
  go(-3, -3.1, 8.8)
  go(1.65, -3.1, 6.475)
  go(1.65, -1.1, 6.475)
  go(-3, -1.1, 4.15)
  go(-3, -3.1, 4.15)
  go(1.65, -3.1, 2.075)
  go(1.65, -1.1, 2.075)
  go(-3, -1.1, 0)
})
it('links the split stair to the Christmas room', () => {
  const { p, go } = visitor()
  p.set(35 - 3.43, 26.65 + 8.8, -245 + 0.24)
  go(-3.43, 3.45, 7.3)
  go(-5.2, 3.45, 7.3)
  go(-5.2, -1.6, 7.3)
  go(-5.2, 3.45, 7.3)
  go(-3.43, 3.45, 7.3)
  go(-3.43, 0.24, 8.8)
})
it('links the core to the attic and back', () => {
  const { p, go } = visitor()
  p.set(35, 26.65 + 8.8, -239)
  go(0, -0.95, 12.5)
  go(0.8, -0.95, 12.5)
  go(0.8, -9, 12.5)
  go(0.8, -0.95, 12.5)
  go(0, -0.95, 12.5)
  go(0, 6, 8.8)
})
it('crosses the winter garden threshold', () => {
  const { h, p, go } = visitor()
  p.set(35 + 14.76, 26.65, -245 + 1.69)
  h.trigger(p)
  h.tick(1)
  go(14.76, 4.4, 0.32)
  go(14.76, 1.69, 0)
})
for (const [name, x, z, count] of [
  ['west', -9.65, 4.6, 87],
  ['east', 10.3, 4.4, 89],
] as const) {
  it('walks the ' + name + ' tower', () => {
    const { h, p } = visitor()
    p.set(35 + x, 26.65, z - 245 + 0.78)
    for (let j = 0; j < count * 5; j++) {
      const a = ((j + 0.5) * Math.PI) / 40
      const u = 35 + x + 0.78 * Math.sin(a),
        v = z - 245 + 0.78 * Math.cos(a)
      if (name === 'east' && p.y > 39.65 && h.doors[2].t === 0) {
        h.trigger(p)
        h.tick(1)
      }
      h.travel(p, u - p.x, v - p.z)
      expect(
        Math.hypot(u - p.x, v - p.z),
        'rise ' + j / 5 + ' h ' + (p.y - 26.65),
      ).toBeLessThan(0.02)
    }
  })
}
it('keeps the enclosed hall present when the entrance closes inside', () => {
  const { h, p, go } = visitor()
  let active = false
  h.setAssembly = (value) => {
    active = value
  }
  go(-5, 7.3, 0)
  h.trigger(p)
  h.tick(1)
  go(-5, 4.15, 0)
  expect(h.near(p)?.id).toBe('D051')
  h.trigger(p)
  h.tick(1)
  expect(h.doors[0].t).toBe(0)
  expect(active).toBe(true)
  h.trigger(p)
  h.tick(1)
  go(-5, 7.3, 0)
  h.trigger(p)
  h.tick(1)
  expect(active).toBe(false)
})
it('blocks both north balcony wall bypasses with the portal closed and open', () => {
  for (const x of [0.24, 2.45])
    for (const open of [0, 1]) {
      const { h, p } = visitor()
      const d = h.doors.find((d) => d.id === 'B15')!
      d.target = open
      h.tick(1)
      p.set(35 + x, 30.8, -256)
      h.travel(p, 0, -2)
      expect(p.z + 245).toBeGreaterThan(-12.075)
    }
})
it('allows a return through the centre of B15', () => {
  const { h, p, go } = visitor()
  p.set(36.2, 30.8, -256)
  h.trigger(p)
  h.tick(1)
  go(1.2, -12.96, 4.32)
  go(1.2, -11, 4.15)
})
for (const [id, x, z, y, dx, dz] of [
  ['B18', 0, 6.35, 4.15, 0, 1.5],
  ['B20', 0, 6.35, 8.8, 0, 1.5],
  ['B19', 2.08, 5.75, 8.8, 1.8, 0],
  ['B25', -9.65, 6.27, 8.19, 0, 1.22],
  ['B27', 10.3, 6.22, 6.28, 0, 1.35],
  ['D106', 1.2, -12.83, 0, 0, -3.52],
  ['D105', 2.24, -12.52, 0, 1.97, -2.88],
  ['D107', 0.16, -12.52, 0, -1.97, -2.88],
] as const)
  it(id + ' crosses the opening and returns', () => {
    const { p, h } = visitor()
    p.set(35 + x, 26.65 + y, -245 + z)
    expect(h.near(p)?.id).toBe(id)
    h.trigger(p)
    h.tick(1)
    h.travel(p, dx, dz)
    expect(Math.hypot(p.x - 35 - x - dx, p.z + 245 - z - dz)).toBeLessThan(0.06)
    h.travel(p, -dx, -dz)
    expect(Math.hypot(p.x - 35 - x, p.z + 245 - z)).toBeLessThan(0.06)
  })
it('walks the last spiral turn to the observatory deck, closes, reopens and returns', () => {
  const { p, go, h } = visitor()
  h.doors[2].target = 1
  h.tick(1)
  p.set(35 + 10.16, 26.65 + 15.5275, -245 + 3.64)
  go(9.66, 3.94, 15.5275)
  go(8.55, 3.94, 15.5275)
  h.trigger(p)
  h.tick(1)
  expect(h.doors[2].t).toBe(0)
  h.trigger(p)
  h.tick(1)
  expect(h.doors[2].t).toBe(1)
  go(9.66, 3.94, 15.5275)
  go(10.16, 3.64, 15.5275)
})

for (const id of ['D105', 'D106', 'D107'])
  it(id + ' keeps the outside path after closing, in both directions', () => {
    const { h, p } = visitor()
    const d = h.doors.find((d) => d.id === id)!
    const dx = Math.sin(d.angle),
      dz = Math.cos(d.angle)
    p.set(35 + d.x - dx, 26.65, -245 + d.z - dz)
    const toggle = (state: number) => {
      expect(h.near(p)?.id).toBe(id)
      h.trigger(p)
      h.tick(1)
      expect(d.t).toBe(state)
    }
    const walk = (v: number) => {
      h.travel(p, dx * v, dz * v)
      const [u, b] = d.local(p.x - 35, p.z + 245)
      expect(Math.abs(u)).toBeLessThan(0.06)
      expect(h.valid(p.x - 35, p.z + 245, 0)).toBe(0)
      return b
    }
    toggle(1)
    expect(walk(1.9)).toBeCloseTo(0.9)
    toggle(0)
    expect(walk(1.55)).toBeCloseTo(2.45)
    expect(walk(-1.55)).toBeCloseTo(0.9)
    toggle(1)
    expect(walk(-1.9)).toBeCloseTo(-1)
    toggle(0)
  })
it('rejects closing B20 onto a visitor on the shallow deck', () => {
  const { h, p } = visitor()
  p.set(35, 26.65 + 8.8, -245 + 6.35)
  const door = h.near(p)!
  expect(door.id).toBe('B20')
  h.trigger(p)
  h.tick(1)
  h.travel(p, 0, 1.69)
  expect(p.z + 245).toBeCloseTo(8.04)
  h.trigger(p)
  h.tick(1)
  expect(door.t).toBe(1)
  h.travel(p, 0, -1.69)
  h.trigger(p)
  h.tick(1)
  expect(door.t).toBe(0)
})

it('opens D051 inward and keeps the moving leaves and open jambs clear', () => {
  const { h, p } = visitor()
  p.set(30.7, 26.65, -237.89)
  h.trigger(p)
  h.tick(0.4)
  expect(h.doors[0].leaves[1].rotation.y).toBeLessThan(0)
  h.travel(p, 0, -2)
  expect(p.z + 245).toBeGreaterThan(6.9)
  h.tick(1)
  h.travel(p, 0, -2)
  expect(p.z + 245).toBeGreaterThan(6.55)
  h.travel(p, -0.7, 0)
  h.travel(p, 0, -2)
  expect(p.z + 245).toBeLessThan(5)
})
it('reserves the swept recesses while sliding and rejects unsafe operation', () => {
  for (const [id, u, v] of [
    ['D106', 0.14652, -0.76],
    ['B15', 0.6336, -0.76],
  ] as const) {
    const { h, p } = visitor()
    const d = h.doors.find((d) => d.id === id)!
    const c = Math.cos(d.angle),
      s = Math.sin(d.angle)
    p.set(35 + d.x + c * u + s * v, 26.65 + d.y, -245 + d.z - s * u + c * v)
    expect(h.near(p)).toBeUndefined()
    p.set(35 + d.x - s, 26.65 + d.y, -245 + d.z - c)
    h.trigger(p)
    h.tick(0.2)
    expect(d.t).toBeGreaterThan(0)
    h.travel(p, s, c)
    expect(d.local(p.x - 35, p.z + 245)[1]).toBeLessThanOrEqual(-d.insideLimit)
  }
})
