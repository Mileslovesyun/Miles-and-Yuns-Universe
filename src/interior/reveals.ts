import * as T from 'three'
import { prism } from './cut'

// Centers are on the surveyed liner, not the outer decorative panel.
// The local positive Z axis faces the room.
export const reveals = [
  [66,17.825,.84,-.11,-1],[67,17.825,.84,-2.99,-1],
  [68,17.825,4.39,-.11,-1],[69,17.825,4.39,-2.99,-1],
  [75,-9.2,4.39,-2.22,1],[76,-9.2,4.39,1.22,1],
  [80,14.92,.84,-8.4,0],[81,11.48,.84,-8.4,0],
  [82,14.92,4.39,-8.4,0],[83,11.48,4.39,-8.4,0],
].map(([id,x,y,z,quarter])=>{
  const angle=quarter*Math.PI/2
  return {id,x,y,z,angle,cut:prism(x,z,1.18,.14,y,y+2.12,angle)}
})

export function windowCases(add:(g:T.BufferGeometry,color:number)=>void){
  const oak=0x613826, gold=0xbe8647, stone=0xead8b6, blue=0x324361
  for(const {x,y,z,angle} of reveals){
    const place=(g:T.BufferGeometry,c:number)=>add(g.rotateY(angle).translate(x,y,z),c)
    const box=(u:number,h:number,d:number,w:number,b:number,t:number,c:number)=>
      place(new T.BoxGeometry(w,b,t).translate(u,h,d),c)
    // Solid back, deep jambs and sill. The front is flush with the liner.
    box(0,1.06,-.089,1.19,2.13,.018,blue)
    for(const sign of [-1,1]){
      box(sign*.554,1.06,-.021,.074,2.12,.122,stone)
      box(sign*.5,.8,-.025,.034,1.51,.085,oak)
    }
    for(const h of [.04,2.08]) box(0,h,-.02,1.04,.082,.12,stone)
    box(0,.844,-.034,.055,1.54,.07,oak)
    box(0,.82,-.045,.98,.036,.056,gold)
    for(const side of [-1,1]){
      const center=side*.25
      const pane=new T.Shape()
      pane.moveTo(-.205,.107)
      pane.lineTo(-.205,1.5)
      pane.quadraticCurveTo(-.205,1.66,0,1.82)
      pane.quadraticCurveTo(.205,1.66,.205,1.5)
      pane.lineTo(.205,.107)
      pane.closePath()
      place(new T.ShapeGeometry(pane).translate(center,0,-.076),0xffce85)
      for(const s of [-1,1]){
        const a=center+s*.205
        const path=new T.QuadraticBezierCurve3(new T.Vector3(a,1.5,-.045),
          new T.Vector3(a,1.66,-.045),new T.Vector3(center,1.82,-.045))
        place(new T.TubeGeometry(path,10,.022,6,false),gold)
      }
      for(let j=0;j<4;j++)
        place(new T.RingGeometry(.132,.157,4)
          .translate(center,.295+j*.34,-.056),gold)
    }
    place(new T.TorusGeometry(.135,.022,6,24).translate(0,1.84,-.059),gold)
  }
}

// The B15 panels withdraw behind the original north wall. Bake coordinates
// into one vertex-coloured mesh per side so room lighting stays in local metres.
export function memoryPanels(rooms:T.Object3D,merge:(g:T.BufferGeometry[])=>T.BufferGeometry){
  return [-1,1].map(sign=>{
    const pieces:T.BufferGeometry[]=[]
    function trim(x:number,y:number,z:number,w:number,h:number,d:number,col:number){
      const g=new T.BoxGeometry(w,h,d).translate(1.2+sign*(.29+x),4.32+y,-11.8+z)
      const color=new T.Color(col)
      const rgb=new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<rgb.length;i+=3) color.toArray(rgb,i)
      g.setAttribute('color',new T.BufferAttribute(rgb,3))
      pieces.push(g)
    }
    trim(0,1.15,0,.58,2.3,.039,0x613826)
    for(const [y,h] of [[.39,.52],[1.49,1.36]]){
      trim(0,y,.022,.459,h,.01,0xbe8647)
      trim(0,y,.03,.402,h-.063,.012,0x324361)
    }
    trim(-.242,1.03,.045,.029,.29,.037,0xbe8647)
    const mesh=new T.Mesh(merge(pieces),new T.MeshStandardMaterial({vertexColors:true,fog:false}))
    mesh.name='Memory balcony lining '+sign
    rooms.add(mesh)
    return (t:number)=>{
      const travel=t*t*(3-2*t)
      mesh.position.x=sign*.58*travel
      mesh.position.z=-.13*Math.min(1,travel*5)
    }
  })
}

export function nearWindow(x:number,z:number,floor:number){
  for(const w of reveals){
    if(floor>=w.y+2.12 || floor+1.8<=w.y) continue
    const dx=x-w.x,dz=z-w.z
    const along=w.angle===0 ? dx : dz
    const normal=w.angle===0 ? dz : Math.sign(w.angle)*dx
    const u=Math.max(0,Math.abs(along)-.595)
    const v=Math.max(0,-.098-normal,normal-.04)
    if(u*u+v*v<.35*.35) return true
  }
  return false
}
