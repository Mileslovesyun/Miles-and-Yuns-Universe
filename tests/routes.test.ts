import { it, expect } from 'vitest'
import { Vector3 } from 'three'
import { roomGraph, identify } from '../src/interior/graph'
import { Residence } from '../src/interior/walk'

const { stops, links } = roomGraph
type Stop = keyof typeof stops
type Link = (typeof links)[number]

it('identifies every surveyed room and landing at its own level', () => {
  const errors = []
  for (const [id, { x, z, y, floor, room }] of Object.entries(stops)) {
    const actual = identify(x, z, y)
    if (floor !== actual.floor || room !== actual.room)
      errors.push([id, actual])
  }
  expect(errors).toEqual([])
})
function walk(start: Stop) {
  const s = stops[start]
  const p = new Vector3(35 + s.x, 26.65 + s.y, -245 + s.z)
  const h = new Residence()
  h.ready = true
  function cross({ from, to, via }: Link, reverse = false) {
    const goal = stops[reverse ? from : to]
    const checkpoints = reverse ? [...via].reverse() : via
    for (const [x, z, open] of [
      ...checkpoints,
      [goal.x, goal.z] as [number, number],
    ]) {
      h.travel(p, 35 + x - p.x, -245 + z - p.z)
      const delta = Math.hypot(p.x - 35 - x, p.z + 245 - z)
      const name = reverse ? to + ' → ' + from : from + ' → ' + to
      if (delta > 0.005)
        throw Error(
          name +
            ' missed ' +
            [x, z] +
            ' at ' +
            [p.x - 35, p.z + 245, p.y - 26.65],
        )
      if (open) {
        expect(h.near(p)?.id, name).toBe(open)
        h.trigger(p)
        h.tick(1)
      }
    }
    expect([h.room, h.floor], 'at ' + (reverse ? from : to)).toEqual([
      goal.room,
      goal.floor,
    ])
    expect(p.y - 26.65, (reverse ? from : to) + ' elevation').toBeCloseTo(
      goal.y,
      3,
    )
  }
  return { h, p, cross }
}
for (const edge of links)
  it(edge.from + ' → ' + edge.to, () => {
    const { cross } = walk(edge.from)
    cross(edge)
    cross(edge, true)
  })
it('traverses the complete circulation graph and returns to the porch without repositioning', () => {
  const { h, cross } = walk('porch')
  const reached = new Set<Stop>()
  function visit(stop: Stop) {
    reached.add(stop)
    for (const edge of links.filter((e) => e.from === stop)) {
      cross(edge)
      visit(edge.to)
      cross(edge, true)
    }
  }
  visit('porch')
  expect(h.doors.every((d) => d.t === 0)).toBe(true)
  expect(h.enclosed).toBe(false)
  expect([...reached].sort()).toEqual(Object.keys(stops).sort())
}, 30000)
