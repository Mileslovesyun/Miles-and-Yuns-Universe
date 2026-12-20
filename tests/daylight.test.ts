import { expect, it } from 'vitest'
import { daylight, sheltered } from '../src/core/daylight'
import plates from '../src/interior/plates.json'

it('restores the approved shadow rigs and haze without drift', () => {
  const light = daylight(18)
  expect(light.sun.toArray()).toEqual([-32,42,15])
  expect(light.castle.toArray()).toEqual([-34,33,40])
  expect(light.sky.getHex()).toBe(0xb9caff)
  expect(light.direct.getHex()).toBe(0xffddcf)
  expect([light.key, light.fill, light.haze]).toEqual([1,1,1])
  expect(light.weights.toArray()).toEqual([0,0,0])
})

it('wraps midnight and blends every minute without a dark or invalid rig', () => {
  expect(daylight(24)).toEqual(daylight(0))
  for (let minute = 0; minute < 1440; ++minute) {
    const sample = daylight(minute/60)
    expect(sample.weights.manhattanLength()).toBeLessThanOrEqual(1.00001)
    expect(Math.min(sample.key,sample.fill,sample.sun.y,sample.haze)).toBeGreaterThan(0)
  }
  expect(daylight(12).fill).toBeGreaterThan(daylight(23).fill)
})

it('shelters the room boundaries and tower landings without blanketing the porch', () => {
  for (const f of plates) {
    for (const [id, parts] of Object.entries(f.rooms)) {
      for (const [ring] of parts ?? []) {
        for (const [x,z] of ring)
          expect(sheltered(x,f.level+1.65,z), id+' '+[x,z]).toBe(true)
      }
    }
  }
  expect(sheltered(-5,1.65,6.0)).toBe(true)
  expect(sheltered(10.3,17.2,4.4)).toBe(true)
  expect(sheltered(-5,1.65,9)).toBe(false)
})

import { chandeliers,fixtures } from '../src/interior/fixtures'
it('keeps every pendant at least 2.1 metres over its floor',()=>{
  let count=0
  chandeliers(g=>{
    g.computeBoundingBox()
    const box=g.boundingBox!
    const y=box.min.y, floor=y>7.3?7.3:y>4.15?4.15:0
    expect(y-floor).toBeGreaterThan(2.1)
    count++
  })
  expect(count).toBeGreaterThan(fixtures.length*20)
})
