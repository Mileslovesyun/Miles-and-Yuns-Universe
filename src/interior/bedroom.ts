import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { projectFinish, type Finish } from './finishes'
import type { Portal } from './portals'

// The room face of the south lining is at 7.06, the pocket starts at 7.14.
export function bedroomDoors(rooms:T.Object3D, door:Portal, finishes:Map<Finish,T.MeshStandardMaterial>){
  const half=door.width/2
  const frame:T.BufferGeometry[]=[]
  const box=(x:number,y:number,z:number,w:number,h:number,d:number)=>
    new T.BoxGeometry(w,h,d).translate(x,y,z).toNonIndexed()
  function add(parent:T.Object3D,parts:T.BufferGeometry[],name:Finish){
    for(const part of parts){
      // Choose projection from each triangle, including the curved gold inlay.
      part.computeVertexNormals()
      projectFinish(part,name==='walnut')
    }
    parent.add(new T.Mesh(mergeGeometries(parts),finishes.get(name)!))
  }
  const top=door.y+door.height
  frame.push(box(0,top+.073,7.06,door.width+.34,.146, .14))
  const panels=door.leaves.map((leaf,i)=>{
    const sign=i===0?-1:1
    const panel=new T.Group()
    panel.name='B18 interior '+sign
    rooms.add(panel)
    frame.push(box(sign*(half+.075),door.y+door.height/2,7.06,.15,door.height, .14))
    const x=sign*half/2
    // Match the cutter overlap at the meeting stile to prevent a subpixel seam.
    const wood=[box(x,door.y+door.height/2,7.228,half+.0001,door.height,.052)]
    const gold:T.BufferGeometry[]=[]
    for(const side of [-1,1]){
      wood.push(box(x+side*.513,5.325,7.19,.125,2.29,.036))
      gold.push(box(x+side*.419,5.16,7.184,.019,1.6,.018))
    }
    for(const y of [4.29,4.94,6.37]) wood.push(box(x,y,7.19,.9,.115,.036))
    for(const y of [4.36,4.87,5.01]) gold.push(box(x,y,7.184,.84,.019,.018))
    for(const side of [-1,1]){
      const curve=new T.QuadraticBezierCurve3(new T.Vector3(x+side*.419,5.96,7.184),
        new T.Vector3(x+side*.419,6.15,7.184),new T.Vector3(x,6.3,7.184))
      gold.push(new T.TubeGeometry(curve,16,.011,6,false).toNonIndexed())
    }
    gold.push(box(sign*.114,5.28,7.171,.034,.29,.04))
    for(const y of [5.14,5.42])
      gold.push(new T.OctahedronGeometry(.045).translate(sign*.114,y,7.191))
    add(panel,wood,'walnut')
    add(panel,gold,'agedGold')
    return ()=>{ panel.position.x=leaf.position.x-sign*half }
  })
  add(rooms,frame,'walnut')
  add(rooms,[box(0,top+.08,6.98,door.width+.39,.034,.026)],'agedGold')
  return ()=>panels.forEach(sync=>sync())
}
