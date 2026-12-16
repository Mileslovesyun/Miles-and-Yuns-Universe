import { expect, it } from 'vitest'
import { Scene, Vector3, Raycaster } from 'three'
import { approachSection, addApproach } from '../src/world/approach'
import { clear, move, groundLevel } from '../src/navigation/walk'

const scene = new Scene()
addApproach(scene)
scene.updateMatrixWorld()
it('connects the village, overlook, bridge and porch in both directions', () => {
  const route = Array.from({ length: 199 }, (_, i) => {
    const z = -40 - i
    return { z, x: approachSection(z).x }
  })
  const p = { x: 0, z: -40 }
  for (const { x, z } of route.concat([...route].reverse())) {
    const height = groundLevel(p.x, p.z)
    move(p, x - p.x, z - p.z)
    expect(p.x).toBeCloseTo(x)
    expect(p.z).toBeCloseTo(z)
    expect(Math.abs(groundLevel(p.x, p.z) - height)).toBeLessThanOrEqual(
      0.5 + 1e-8,
    )
  }
  expect(approachSection(-105)).toMatchObject({ x: -10, y: 10.4 })
  expect(groundLevel(30, -175)).toBe(20)
  expect(groundLevel(30, -234)).toBe(25)
})
it('blocks movement over the ravine and across the bridge edges', () => {
  for (const sign of [-1, 1]) {
    const p = { x: 30, z: -192 }
    move(p, 100 * sign, 0)
    expect(Math.abs(p.x - 30)).toBeLessThanOrEqual(3.25)
    expect(clear(30 + sign * 3.6, -192)).toBe(false)
  }
  expect(clear(-16, -105)).toBe(false)
})
it('matches the collision height to the visible pass and bridge', () => {
  for (const n of [47.2, 56.8, 79, 105, 129.4, 153.8, 170, 173, 178, 208.99]) {
    const { x, y } = approachSection(-n)
    const ray = new Raycaster(new Vector3(x, 40, -n), new Vector3(0, -1, 0))
    expect(ray.intersectObject(scene)[0]?.point.y).toBeCloseTo(y, 4)
  }
  for (const n of [179, 191, 203]) {
    const ray = new Raycaster(
      new Vector3(20, 10, -n),
      new Vector3(1, 0, 0),
      0,
      20,
    )
    expect(
      ray.intersectObject(scene.getObjectByName('Three arch bridge')!),
    ).toHaveLength(0)
  }
})
it('preserves views of both towers and gable from the village and overlook', () => {
  for (const eye of [
    new Vector3(0, 1.65, -14),
    new Vector3(-10, 12.05, -105),
  ]) {
    for (const x of [26, 35, 45]) {
      const delta = new Vector3(x, 38, -245).sub(eye)
      const ray = new Raycaster(
        eye,
        delta.clone().normalize(),
        0,
        delta.length(),
      )
      expect(ray.intersectObject(scene)).toHaveLength(0)
    }
  }
})
