import { expect, it } from 'vitest'
import { fittings, obstructed } from '../src/interior/suites'
it('reserves the hearths and wall panels on their own storeys',()=>{
  for(const f of fittings){
    const probe=(offset:number,h:number)=>obstructed(f.x+Math.sin(f.angle)*offset,
      f.z+Math.cos(f.angle)*offset,h)
    expect(probe(f.depth+.349,f.y)).toBe(true)
    expect(probe(f.depth+.351,f.y)).toBe(false)
    expect(probe(f.depth,f.y+4.15)).toBe(false)
  }
})

it('protects the projecting rear face and corners of the bedroom screen',()=>{
  expect(obstructed(3.211,3.22,4.15)).toBe(true)
  expect(obstructed(3.11,2.18,4.15)).toBe(true)
  expect(obstructed(3.15,2.14,4.15)).toBe(false)
})

import { Residence, towers } from '../src/interior/walk'
it('keeps both spiral centers clear even between support samples',()=>{
  const visitor = new Residence()
  const a = Math.PI / 9
  for (const t of towers) {
    const test = (r:number) => visitor.valid(t.x+r*Math.sin(a),t.z+r*Math.cos(a),.173)
    expect(test(.78)).toBeDefined()
    expect(test(.49)).toBeUndefined()
    expect(test(.529)).toBeUndefined()
  }
})
