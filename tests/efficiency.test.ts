import * as T from 'three'
import { it, expect } from 'vitest'
import {
  compactNormals,
  indexNeighbours,
  staticBatches,
} from '../src/interior/batches'
import { Samples } from '../src/core/profile'
import { ShadowRefresh } from '../src/core/refresh'
import { prepareFurniture } from '../src/interior/furniture'
import { unpack } from '../src/interior/transfer'

it('retains every triangle and seam, including signed zero and distinct UVs', () => {
  for (const side of [12, 106]) {
    const g = new T.PlaneGeometry(4, 4, side, side).toNonIndexed()
    g.attributes.uv.setY(3, 0.317)
    g.attributes.normal.setX(4, -0)
    const original = g.clone()
    indexNeighbours(g)
    expect(g.index?.count).toBe(original.attributes.position.count)
    const roundTrip = g.toNonIndexed()
    for (const [k, a] of Object.entries(original.attributes)) {
      const copy = roundTrip.attributes[k]
      expect(
        Buffer.compare(
          Buffer.from(copy.array.buffer),
          Buffer.from(a.array.buffer),
        ),
      ).toBe(0)
    }
  }
})
it('keeps disconnected opaque clusters with conservative bounds and no lost parts', () => {
  const parts = [-8, 8].map((x) =>
    new T.PlaneGeometry(2, 3, 80, 80).translate(x, 0, 0).toNonIndexed(),
  )
  const batches = staticBatches(parts)
  expect(batches).toHaveLength(2)
  for (const [i, batch] of batches.entries()) {
    batch.computeBoundingSphere()
    expect(batch.boundingSphere!.center.x).toBe(i ? 8 : -8)
    expect(batch.attributes.position.count).toBe(
      parts[i].attributes.position.count,
    )
  }
})
it('keeps furniture positions intact and normals within a signed short step', () => {
  const batches = prepareFurniture()
  expect(batches.some((b) => b.surface === 'accents')).toBe(true)
  for (const batch of batches) {
    const g = unpack(batch.geometry)
    const { position, normal } = g.attributes
    compactNormals(g)
    expect(g.attributes.position).toBe(position)
    const compact = g.attributes.normal
    expect(compact.normalized).toBe(true)
    let worst = 0
    for (let i = 0; i < normal.count; i++)
      for (let k = 0; k < 3; k++)
        worst = Math.max(
          worst,
          Math.abs(normal.getComponent(i, k) - compact.getComponent(i, k)),
        )
    expect(worst).toBeLessThan(1 / 32767)
  }
}, 15000)
it('refreshes opening and closed shadows even on interrupted or single-frame transitions', () => {
  const shadow = new ShadowRefresh()
  expect(shadow.update(0, true)).toBe(true)
  expect(shadow.update(49, true)).toBe(false)
  expect(shadow.update(50, true)).toBe(true)
  expect(shadow.update(51, false)).toBe(true)
  expect(shadow.update(52, true)).toBe(true)
  shadow.reset()
  expect(shadow.update(53, true)).toBe(true)
  expect(shadow.update(54, false)).toBe(true)
  expect(shadow.update(55, false)).toBe(true)
})
it('limits device samples and uses nearest-rank percentiles', () => {
  const series = new Samples(100)
  expect(series.report()).toEqual({ n: 0 })
  series.add(500)
  for (let i = 1; i <= 100; i++) series.add(i)
  expect(series.report()).toEqual({
    n: 100,
    mean: 50.5,
    p95: 95,
    p99: 99,
    peak: 100,
  })
})
