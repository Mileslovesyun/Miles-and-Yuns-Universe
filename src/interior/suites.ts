import * as T from 'three'

// Local +Z faces the visitor. Depth includes the projecting hearth or plinth.
export const fittings = [
  { x:0, z:7.06, y:0, angle:Math.PI, half:1.52, depth:.76, kind:'hearth' },
  { x:6.63, z:-8.56, y:0, angle:0, half:1.52, depth:.76, kind:'hearth' },
  { x:2.86, z:4.42, y:4.15, angle:-Math.PI/2, half:2, depth:.19, kind:'bed' },
  ...[-.84,3.24].map(x=>({ x,z:-11.735,y:4.15,angle:0,half:.92,depth:.19,kind:'memory' })),
]

export function obstructed(x:number,z:number,h:number) {
  // Fixed B18 jambs stay in place while the two leaves retract.
  if(h+1.8>4.175 && h<6.475){
    const dx=Math.max(0,Math.abs(Math.abs(x)-1.245)-.075)
    const dz=Math.max(0,Math.abs(z-7.06)-.07)
    if(dx*dx+dz*dz<.35*.35) return true
  }
  for(const f of fittings){
    if(h+1.8<=f.y || h>=f.y+(f.kind==='memory'?2.94:3.94)) continue
    const dx=x-f.x,dz=z-f.z
    const u=f.angle<0?dz:dx
    const v=f.angle<0?-dx:f.angle===0?dz:-dz
    if(Math.hypot(Math.max(0,Math.abs(u)-f.half),Math.max(0,-.01-v,v-f.depth))<.35) return true
  }
  return false
}

export function suites(add:(g:T.BufferGeometry,col:number)=>void){
  const oak=0x613826,gold=0xbe8647,cream=0xead8b6,blue=0x324361,iron=0x251f26
  for(const f of fittings){
    function place(g:T.BufferGeometry,col:number){
      add(g.rotateY(f.angle).translate(f.x,f.y,f.z),col)
    }
    function box(x:number,y:number,z:number,w:number,h:number,d:number,col:number){
      place(new T.BoxGeometry(w,h,d).translate(x,y,z),col)
    }
    function rose(y:number,z:number,r:number){
      place(new T.TorusGeometry(r,.023,6,40).translate(0,y,z),gold)
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        place(new T.OctahedronGeometry(r*.42).scale(.44,1,.20)
          .translate(0,r*.51,0).rotateZ(a).translate(0,y,z),cream)
      }
    }
    function arch(x:number,base:number,peak:number,r:number,d:number){
      const s=new T.Shape()
      s.moveTo(-r,base)
      s.lineTo(-r,peak-r)
      s.quadraticCurveTo(-r,peak-r*.44,0,peak)
      s.quadraticCurveTo(r,peak-r*.44,r,peak-r)
      s.lineTo(r,base)
      s.closePath()
      place(new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false})
        .translate(x,0,d),f.kind==='bed'?0x20365d:blue)
      for(const side of [-1,1]){
        const a=x+side*r
        box(a,(peak-r+base)/2,d+.03,.043,peak-r-base,.05,gold)
        const curve=new T.QuadraticBezierCurve3(new T.Vector3(a,peak-r,d+.03),
          new T.Vector3(a,peak-r*.44,d+.03),new T.Vector3(x,peak,d+.03))
        place(new T.TubeGeometry(curve,12,.024,6,false),gold)
      }
    }
    if(f.kind==='hearth'){
      // Decorative recessed electric firebox. No penetration of the exterior wall.
      box(0,.08,.375,3.04,.15,.77,cream)
      box(0,.83,.096,2.35,1.36,.206,iron)
      for(const side of [-1,1]){
        const x=side*1.085
        box(x,.85,.254,.52,1.39,.52,cream)
        for(const offset of [-.112,.112])
          place(new T.CylinderGeometry(.068,.085,1.06,12).translate(x+offset,.84,.517),oak)
        for(const y of [.24,1.43]) box(x,y,.329,.58,.16,.65,gold)
        for(let i=0;i<4;i++) box(side*(.09+i*.185),.348,.454,.026,.39,.035,iron)
      }
      box(0,1.423,.307,1.65,.24,.626,cream)
      box(0,1.58,.34,2.94,.10,.70,oak)
      box(0,1.65,.35,3,.055,.72,gold)
      box(0,.294,.458,1.68,.045,.056,iron)
      for(let i=0;i<3;i++)
        place(new T.CylinderGeometry(.075,.075,1.22,10).rotateZ(1.48+i*.09)
          .translate(0,.254+.139*i,.32),oak)
      box(0,2.82,.064,2.17,2.29,.14,oak)
      arch(0,1.71,3.81,.88,.13)
      rose(2.77,.17,.49)
      for(const y of [3.84,3.92]) box(0,y,.104,2.32,.067,.228,cream)
    }else{
      const bed=f.kind==='bed', top=bed?3.87:2.89
      box(0,top/2,.045,2*f.half,top,.106,oak)
      for(const i of [-1,0,1])
        arch(i*f.half*.64,.34,top-(i?.47:.18),f.half*.28,.095)
      rose(top*.68,.134,f.half*.176)
      for(const y of [.16,.31,top-.04]) box(0,y,.09,2*f.half,.088,.19,gold)
    }
  }
  // Coffers follow each local soffit, leaving the stair void unobstructed.
  for(const [x,z,y,w,d,n,m] of [
    [0,3.55,3.958,5.38,6.48,3,4],[5.48,.61,3.958,4.42,5.92,3,4],
    [6.52,-5.86,3.958,3.96,4.65,3,3],[0,3.62,8.62,5.36,6.32,3,4],
    [1.2,-9.98,7.12,6.24,3.01,4,2],[1.2,-6.68,7.12,6.24,2.93,4,2],
  ]){
    const a=w/n,b=d/m
    for(let i=0;i<=n;i++) add(new T.BoxGeometry(.093,.135,d+.1)
      .translate(x-w/2+i*a,y-.061,z),oak)
    for(let j=0;j<=m;j++){
      add(new T.BoxGeometry(w+.1,.11,.087).translate(x,y-.047,z-d/2+j*b),oak)
      for(let i=0;i<=n;i++) add(new T.CylinderGeometry(.108,.063,.079,8)
        .translate(x-w/2+i*a,y-.144,z-d/2+j*b),gold)
    }
  }
}

// The two isolated ridge runs use the same pitch and crown limits as roof.ts.
// Stop before the intersecting roof valleys and the stair landing.
export function rafters(add:(g:T.BufferGeometry,col:number)=>void){
  for(const [cx,half,eave,peak,cap,start,end] of [
    [1.2,3.35,11.46,17.58,15.72,-11.3,-8.8],
    [0,2.9,11.91,18.07,15.84,1.7,6.7],
  ]){
    const slope=(peak-eave)/half, lip=(peak-cap)/slope
    const foot=(peak-12.49)/slope
    const count=Math.round((end-start)/1.25)
    for(let i=0;i<=count;i++){
      const z=start+i*(end-start)/count
      add(new T.BoxGeometry(2*lip+.1,.14,.135).translate(cx,cap-.065,z),0x613826)
      for(const sign of [-1,1]){
        const dx=sign*(foot-lip),dy=12.49-cap
        add(new T.BoxGeometry(Math.hypot(dx,dy),.14,.135)
          .rotateZ(Math.atan2(dy,dx))
          .translate(cx+sign*(foot+lip)/2-sign*.037,(cap+12.49)/2-.028,z),0x613826)
      }
      add(new T.CylinderGeometry(.133,.075,.095,8).translate(cx,cap-.18,z),0xbe8647)
    }
  }
}
