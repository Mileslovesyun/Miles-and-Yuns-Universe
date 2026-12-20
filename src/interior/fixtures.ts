import * as T from 'three'

// [center X, ceiling Y, center Z, drop, radius, arms]. Keep circulation clear.
export const fixtures=[
  [-5.19,3.87,2.22,1.04,.81,12],
  [0,3.95,3.44,.90,.54,8],
  [5.7,3.95,.48,1.04,.72,10],
  [13.5,3.95,-4.65,.75,.48,6],
  [6.4,3.96,-6,.88,.5,6],
  [1.2,7.11,-9.63,.51,.34,6],
  [13,7.11,-2,.5,.45,6],
  [1,12.32,-7.45,2.43,.55,8],
  [13,11.56,-3,1.65,.45,6],
] as const
export const wick=0xffe9af
export function chandeliers(add:(g:T.BufferGeometry,c:number)=>void){
  for(const [x,top,z,drop,r,count] of fixtures){
    const y=top-drop
    const mount=(g:T.BufferGeometry,c=0xd5aa60)=>add(g.translate(x,y,z),c)
    mount(new T.CylinderGeometry(.032,.045,drop,10).translate(0,drop/2,0))
    mount(new T.CylinderGeometry(.14,.07,.09,12).translate(0,drop-.03,0))
    mount(new T.SphereGeometry(.115,12,8))
    for(const h of [-.04,.04])
      mount(new T.TorusGeometry(r,.018,6,48).rotateX(Math.PI/2).translate(0,h,0))
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count
      const point=(k:number,h:number)=>new T.Vector3(r*k*Math.cos(a),h,r*k*Math.sin(a))
      const arm=new T.QuadraticBezierCurve3(point(0,Math.min(drop,.95)*.52),point(.5,-.16),point(1,0))
      mount(new T.TubeGeometry(arm,9,.017,5,false))
      const place=(g:T.BufferGeometry,h:number,c?:number)=>{
        const p=point(1,h)
        mount(g.translate(p.x,p.y,p.z),c)
      }
      place(new T.CylinderGeometry(.072,.024,.082,10),.052)
      place(new T.CylinderGeometry(.024,.036,.142,10),.16,0xead8b6)
      place(new T.SphereGeometry(.039,8,6).scale(.86,1.83,.86),.287,wick)
      place(new T.OctahedronGeometry(.047).scale(1,2.25,1),-.118,0xead8b6)
    }
    mount(new T.OctahedronGeometry(.094).scale(1,1.28,1).translate(0,-.168,0),0xead8b6)
  }
}
