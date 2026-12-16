import { expect, it } from 'vitest'
import { clear, move } from '../src/navigation/walk'
import { houses, masses } from '../src/world/layout'
it('has a continuous path around both sides of the tree to the north exit', () => {
  for (const side of [-1, 1]) {
    const p = { x: 0, z: 34 }
    for (const [x, z] of [
      [0, 15],
      [side * 7, 10],
      [side * 7, -10],
      [0, -15],
      [0, -40],
    ]) {
      move(p, x - p.x, z - p.z)
      expect(p.x).toBeCloseTo(x)
      expect(p.z).toBeCloseTo(z)
    }
  }
})
it('protects the tree, both markets, pines and study limits even on large steps', () => {
  const p = { x: 0, z: 20 }
  move(p, 0, -60)
  expect(p.z).toBeGreaterThanOrEqual(4.85)
  for (const [x, z] of [
    [15, -9],
    [-15, 3],
    [4.5, -45],
    [5, 26],
    [-18, 17],
    [21, 0],
    [0, 45],
  ])
    expect(clear(x, z)).toBe(false)
})
it('keeps pedestrian cameras clear', () => {
  for (const [x, z] of [
    [0, 34],
    [5, 15],
    [-13, -11.8],
    [9, -15],
    [10, 4],
    [-4.8, 16.8],
    [9, 9],
    [0, -14],
    [0, -35],
  ])
    expect(clear(x, z)).toBe(true)
})
it('uses the agreed quantities and positive dimensions', () => {
  expect(houses).toHaveLength(12)
  expect(masses.filter((m) => m.color === '#b64142')).toHaveLength(8)
  for (const m of masses) expect(Math.min(m.w, m.h, m.d)).toBeGreaterThan(0)
})
it('guards benches, lamps, and bakery steps', () => {
  for (const [x, z] of [
    [9, 13],
    [-3.61, 16],
    [-16, -20.3],
  ])
    expect(clear(x, z)).toBe(false)
})
it('leaves a passable gap to the west bench but protects the snowman', () => {
  expect(clear(-6, 13)).toBe(false)
  expect(clear(-7.25, 13)).toBe(true)
})
