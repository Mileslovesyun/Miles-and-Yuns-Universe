import * as T from 'three'
import { it, expect } from 'vitest'
import { packedNormals, interiorFinish } from '../src/interior/finishes'

it('retains signed normal direction, image orientation and mip filtering at two bytes per pixel', () => {
  const map = packedNormals(
    new Uint8ClampedArray([
      98, 127, 251, 255, 128, 137, 255, 255, 131, 138, 254, 255, 114, 114, 254,
      255,
    ]),
    2,
    2,
  )
  const finish = interiorFinish('plaster', { normalMap: map })
  map.dispose()
  const sampled = finish.normalMap as T.DataTexture
  expect(sampled.format).toBe(T.RGFormat)
  expect(sampled.image.data).toEqual(
    new Uint8Array([98, 127, 128, 137, 131, 138, 114, 114]),
  )
  expect(sampled.flipY).toBe(true)
  expect(sampled.generateMipmaps).toBe(true)
  expect(sampled.minFilter).toBe(T.LinearMipmapLinearFilter)
  expect(sampled.colorSpace).toBe(T.NoColorSpace)
  expect(finish.normalMapType).toBe(T.TangentSpaceNormalMap)
  finish.dispose()
})

it('rejects an incomplete pixel buffer', () => {
  expect(() => packedNormals(new Uint8ClampedArray(3), 1, 1)).toThrow(
    'dimensions',
  )
})

import { liningDepth } from '../src/interior/occlusion'

it('isolates grazing-edge correction to open upper rooms and restores exterior rendering', () => {
  const model = new T.Group(),
    details = new T.Group()
  const stone = new T.MeshStandardMaterial()
  const trim = new T.MeshStandardMaterial({
    polygonOffset: true,
    polygonOffsetFactor: 2,
  })
  model.add(new T.Mesh(undefined, stone))
  details.add(new T.Mesh(undefined, trim))
  const update = liningDepth(model, details)
  for (const [x, y, z] of [
    [1.37, 5.8, -9.17],
    [-5.18, 8.95, 0.45],
    [1.17, 14.15, -7.43],
  ]) {
    update(true, x, y, z)
    expect(stone.polygonOffset).toBe(true)
    expect(trim.polygonOffsetFactor).toBe(2)
    update(false, x, y, z)
    expect(stone.polygonOffset).toBe(false)
    expect(stone.polygonOffsetFactor).toBe(0)
  }
  for (const [x, y, z] of [
    [10.3, 17, 4.4],
    [16.6, 1.65, 4.5],
    [-5, 1.65, 7],
    [1.2, 16, -8],
  ]) {
    update(true, 1.37, 5.8, -9.17)
    update(true, x, y, z)
    expect(stone.polygonOffset).toBe(false)
  }
})
