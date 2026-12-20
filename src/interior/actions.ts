import { layout } from './layout'
import { fixtures } from './fixtures'
import type {Vector3} from 'three'

// Three lighting circuits. A control is offered beneath a pendant on its floor.
export function nearbyAction(p:Vector3){
  const x=p.x-35,y=p.y-26.65,z=p.z+245
  if(Math.abs(y-4.15)<.18){
    for(const [kind,a,,b] of layout){
      if(kind!=='gallery' && kind!=='letters') continue
      if(Math.hypot(a-x,b-z)>1.5) continue
      if(kind==='letters' && z>b) return {label:'Inspect letters',item:kind}
      if(kind==='gallery' && (a<0?x>a:x<a))return {label:'Inspect frames',item:a<0?'west':'east'}
    }
  }
  for(const [a,top,b] of fixtures){
    const floor=top<4?0:top<8?4.15:7.3
    if(Math.abs(y-floor)<.18 && Math.hypot(x-a,z-b)<1.48){
      const circuit=floor===0?0:floor===4.15?1:2
      return {label:['Ground floor','First floor','Upper floor'][circuit],circuit}
    }
  }
}
