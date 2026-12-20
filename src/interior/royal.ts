import * as T from 'three'
import { rails, steps } from './walk'

type Add = (g: T.BufferGeometry, color: number) => void
const walnut = 0x613826, honey = 0xbe8647, ivory = 0xead8b6, blue = 0x324361
const V = T.Vector3

export function royalHall(add: Add) {
  const beam = (a: T.Vector3, b: T.Vector3, r: number, color: number) => {
    const mid = a.clone().lerp(b, .5)
    const axis = b.clone().sub(a)
    add(new T.CylinderGeometry(r,r,axis.length(),10)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()))
      .translate(mid.x,mid.y,mid.z),color)
  }
  const seen = new Set<string>()
  for (const [x,y,z,u,v,w] of rails) {
    const n = Math.ceil(Math.hypot(u-x,w-z)/.19)
    for (let i=0;i<=n;i++) {
      const t=i/n, a=x+t*(u-x), b=y+t*(v-y), c=z+t*(w-z)
      const key=[a,b,c].map(p=>p.toFixed(4)).join(',')
      if (seen.has(key)) continue
      seen.add(key)
      const post = i===0 || i===n
      const profile = post
        ? [[0,-.09],[.055,-.09],[.055,.19],[.046,.22],[.046,.83],[.055,.86],[.055,1.03],[0,1.03]]
        : [[0,-.09],[.029,-.09],[.029,.23],[.018,.29],[.035,.39],[.033,.44],[.016,.58],[.023,.76],[.028,.8],[.028,.96],[0,.96]]
      add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),8)
        .translate(a,b,c),walnut)
      if (post) {
        add(new T.CylinderGeometry(.057,.057,.032,8).translate(a,b+.85,c),0xd5aa60)
        add(new T.SphereGeometry(.054,10,6).translate(a,b+1.074,c),0xd5aa60)
      }
    }
    for (const [h,r,col] of [[.145,.034,walnut],[.92,.024,honey],[.98,.046,walnut]])
      beam(new V(x,y+h,z),new V(u,v+h,w),r,col)
  }
  for (const [x,z,y,width,depth,,,rise] of steps) {
    if (!rise || width>.35) continue
    const edge=x+(z===-1.1 ? -1:1)*(width/2-.024)
    add(new T.BoxGeometry(.036,.035,depth).translate(edge,y-.010,z),honey)
  }

  // Blind arcade on the uninterrupted west wall, clear of the tower mouth.
  const trim=(depth:number,y:number,z:number,h:number,width:number,col:number)=>
    add(new T.BoxGeometry(depth,h,width).translate(-9.166+depth/2,y,z),col)
  for(const [y,h,d,col] of [[.12,.22,.105,walnut],[.92,.09,.11,honey],
    [1,.06,.095,walnut],[3.74,.15,.105,ivory],[3.85,.07,.12,honey]]) {
    trim(d,y,-1.18,h,7.2,col)
  }
  for(let j=0;j<5;j++){
    const z=-4.06+1.44*j
    trim(.064,.54,z,.69,1.43,walnut)
    trim(.078,.54,z,.52,1.18,blue)
    const lancet=new T.Shape()
    lancet.moveTo(-.55,1.03)
    lancet.lineTo(-.55,2.72)
    lancet.quadraticCurveTo(-.55,3.13,0,3.56)
    lancet.quadraticCurveTo(.55,3.13,.55,2.72)
    lancet.lineTo(.55,1.03)
    lancet.closePath()
    add(new T.ExtrudeGeometry(lancet,{depth:.045,bevelEnabled:false})
      .rotateY(Math.PI/2).translate(-9.166,0,z),blue)
    for(const sign of [-1,1]){
      const side=z+sign*.55
      beam(new V(-9.112,1,side),new V(-9.112,2.72,side),.038,ivory)
      const arch=new T.QuadraticBezierCurve3(new V(-9.112,2.72,side),
        new V(-9.112,3.13,side),new V(-9.112,3.56,z))
      add(new T.TubeGeometry(arch,14,.038,8,false),ivory)
      trim(.09,1.93,z+sign*.26,1.85,.026,honey)
    }
    add(new T.TorusGeometry(.174,.022,6,24).rotateY(Math.PI/2)
      .translate(-9.11,3.04,z),honey)
  }
  // Ribs spring from the perimeter of a recessed blue ceiling field.
  const cx=-5.19, cz=2.22
  const disc=(r:number,h:number,y:number,col:number) =>
    add(new T.CylinderGeometry(r,r,h,48).translate(cx,y,cz),col)
  const ring=(r:number,t:number,y:number,col:number) =>
    add(new T.TorusGeometry(r,t,6,64).rotateX(Math.PI/2).translate(cx,y,cz),col)
  disc(2.16,.065,3.933,blue)
  for (const r of [2.14,2.02,1.48,.52,.38]) ring(r,.026,3.895,honey)
  for(let i=0;i<12;i++) {
    const angle=i*Math.PI/6
    const point=(r:number,h:number,delta=0)=>new V(
      cx+r*Math.sin(angle+delta),h,cz+r*Math.cos(angle+delta))
    const path=new T.QuadraticBezierCurve3(point(.36,3.78),point(1.72,3.94),point(2.13,3.88))
    add(new T.TubeGeometry(path,12,.032,7,false),ivory)
    for(const sign of [-1,1]) {
      const leaf=new T.QuadraticBezierCurve3(point(.5,3.86),point(1.1,3.84,sign*.48),point(1.91,3.86))
      add(new T.TubeGeometry(leaf,14,.015,5,false),honey)
    }
    add(new T.OctahedronGeometry(.062).translate(...point(1.91,3.86).toArray()),ivory)
  }
  disc(.42,.17,3.825,honey)
  disc(.32,.095,3.70,ivory)
  disc(.21,.08,3.62,walnut)
  // Flush inlay above the +10 mm finished plate surface.
  for (const r of [1.54,1.61,.64])
    add(new T.RingGeometry(r,r+.035,80).rotateX(-Math.PI/2).translate(cx,.014,cz),blue)
  for(let i=0;i<16;i++){
    const r=i%2 ? .96 : 1.43
    const kite=new T.Shape()
    kite.moveTo(0,.15)
    kite.lineTo(.102,.58)
    kite.lineTo(0,r)
    kite.lineTo(-.102,.58)
    kite.closePath()
    add(new T.ShapeGeometry(kite).rotateX(-Math.PI/2).rotateY(i*Math.PI/8)
      .translate(cx,.016,cz),i%2?honey:blue)
  }
}
