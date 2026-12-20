import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { projectFinish, type Finish } from './finishes'
import { layout, type Piece } from './layout'

const wood='walnut',gold='brass',blue='velvet',red='upholstery',white='linen',stone='marble'
type Surface=Finish|number
type Emit=(g:T.BufferGeometry,m:Surface)=>void

// Model in piece coordinates. Bake the transform before lighting so the
// fireplace, reading light and shadow gradients stay in castle metres.
export function modelPiece([kind,X,Y,Z,w,d,h,q=0]:Piece,emit:Emit){
  const put=(g:T.BufferGeometry,m:Surface,x=0,y=0,z=0)=>{
    const part=g.index?g.toNonIndexed():g
    part.translate(x,y,z)
    part.computeVertexNormals()
    projectFinish(part,m===wood||m==='oak')
    part.rotateY(q*Math.PI/2).translate(X,Y+.011,Z)
    emit(part,m)
  }
  const box=(x:number,y:number,z:number,a:number,b:number,c:number,m:Surface,r=0)=>
    put(r?new RoundedBoxGeometry(a,b,c,1,r):new T.BoxGeometry(a,b,c),m,x,y,z)
  const rod=(x:number,y:number,z:number,r:number,b:number,m:Surface,base=r)=>
    put(new T.CylinderGeometry(r,base,b,12),m,x,y,z)
  const oval=(x:number,y:number,z:number,a:number,b:number,c:number,m:Surface)=>
    put(new T.SphereGeometry(1,12,8).scale(a,b,c),m,x,y,z)
  const rim=(x:number,y:number,z:number,a:number,b:number,m:Surface)=>
    put(new T.TorusGeometry(a,b,5,24).rotateX(Math.PI/2),m,x,y,z)
  const legs=(height:number)=>{
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=i*(w/2-.075),z=j*(d/2-.075)
      rod(x,height/2,z,.048,height,wood,.031)
      rod(x,.054,z,.043,.035,gold)
      oval(x,height*.72,z,.059,.074,.059,wood)
    }
  }
  const frame=(x:number,y:number,z:number,a:number,b:number,mat:Surface)=>{
    box(x,y,z,a,b,.04,wood)
    box(x,y,z+.025,a-.055,b-.055,.016,gold)
    box(x,y,z+.04,a-.094,b-.094,.016,mat)
  }
  const candle=(x:number,y:number,z:number)=>{
    rod(x,y+.035,z,.035,.07,gold,.069)
    rod(x,y+.148,z,.032,.16,white)
    oval(x,y+.26,z,.022,.045,.022,0xffce78)
  }
  const paper=(x:number,y:number,z:number)=>{
    box(x,y+.009,z,.32,.018,.214,'paper')
    put(new T.OctahedronGeometry(.042).scale(1,.23,1),0x9b2734,x,y+.025,z)
  }
  const vase=(x:number,y:number,z:number)=>{
    oval(x,y+.133,z,.115,.157,.115,'ceramic')
    rod(x,y+.264,z,.057,.091,gold,.04)
    for(let i=-2;i<=2;i++){
      const a=i*.38
      put(new T.CylinderGeometry(.009,.012,.28,6).rotateZ(a),0x245534,x-.14*Math.sin(a),y+.31+.14*Math.cos(a),z)
      oval(x-.28*Math.sin(a),y+.31+.28*Math.cos(a),z,.063,.056,.06,i%2?0xb02b39:0xffdfbc)
    }
  }
  if(kind==='rug'){
    for(const [i,m] of ([red,gold,blue,red] as const).entries())
      box(0,.002+i*.002,0,w-i*.122,.002,d-i*.122,m)
    for(let k=0;k<12;k++)
      put(new T.OctahedronGeometry(.32).scale(.37,.004,1).translate(0,0,.37).rotateY(k*Math.PI/6),gold,0,.01,0)
  }else if(['chair','seat','bench','sofa','stool'].includes(kind)){
    const fabric=kind==='sofa'?blue:kind==='seat'?'leather':red
    legs(.38)
    box(0,.37,0,w,.12,d,wood,.04)
    box(0,.435,0,w-.025,.028,d-.025,gold)
    box(0,.506,0,w-.05,.14,d-.045,fabric,.065)
    if(kind==='stool')return
    box(0,(h+.39)/2,-d/2+.078,w,h-.39,.15,wood,.068)
    box(0,(h+.44)/2,-d/2+.144,w-.09,h-.52,.106,fabric,.049)
    for(let j=0;j<Math.floor(w/.17);j++)
      oval((j+.5)*w/Math.floor(w/.17)-w/2,h-.19,-d/2+.199,.016,.016,.012,gold)
    if(kind!=='seat')for(const i of [-1,1]){
      box(i*(w/2-.068),.61,.02,.13,.29,d-.085,fabric,.06)
      if(kind==='sofa')put(new RoundedBoxGeometry(.39,.39,.15,2,.069).rotateZ(i*.21).rotateX(-.2),i>0?red:white,i*w*.29,.76,-.085)
    }
  }else if(kind==='bed'){
    box(0,.25,0,w,.39,d,wood,.06)
    box(0,.421,0,w,.045,d,gold)
    box(0,.58,0,w-.13,.28,d-.06,white,.1)
    box(0,.72,.27,w-.136,.13,d-.62,blue,.06)
    box(0,.79,.704,w-.155,.038,.39,red)
    for(const i of [-1,1]){
      box(0,.815,.704+i*.151,w-.17,.014,.028,gold)
      oval(i*.464,.778,-.72,.443,.115,.26,white)
      for(const j of [-1,1]){
        const x=i*(w/2-.09),z=j*(d/2-.09)
        rod(x,1.55,z,.047,3.1,wood,.063)
        for(const y of [.43,.95,2.82,3.03,3.19]) oval(x,y,z,.077,.076,.077,gold)
        for(let k=0;k<4;k++){
          const b=z-j*(.104+k*.078)
          rod(x,2.15,b,.071,1.8,k%2?blue:red,.038)
          rod(x,.76,b,.038,.98,k%2?blue:red,.062)
          rod(x,1.25,b,.047,.06,gold)
        }
      }
      box(i*(w/2-.042),2.94,0,.083,.245,d,blue)
      box(0,2.94,i*(d/2-.042),w,.245,.082,blue)
      box(0,2.83,i*(d/2-.032),w,.032,.064,gold)
    }
    box(0,3.084,0,w,.068,d,wood)
    for(let i=-4;i<=4;i++)oval(i*.226,2.86,d/2-.066,.121,.146,.064,blue)
  }else if(['books','wardrobe','cabinet','chest'].includes(kind)){
    const shelf=kind==='books'
    box(0,h/2,-d/2+.032,w,h,.064,wood)
    for(const i of [-1,1])box(i*(w/2-.038),h/2,0,.076,h,d,wood)
    for(const y of [.065,h-.065]){
      box(0,y,0,w,.126,d,wood)
      box(0,y,d/2-.01,w,.026,.021,gold)
    }
    if(shelf){
      const rows=Math.floor((h-.22)/.34),cols=Math.floor((w-.19)/.094)
      for(let j=0;j<rows;j++){
        const y=.13+j*(h-.26)/rows
        box(0,y,0,w,.041,d,wood)
        for(let k=0;k<cols;k++){
          const x=(k+.5-cols/2)*.094,b=.212+((k*11+j*7)%9)*.011
          const m:Surface=(['bookCloth','leather',blue,red,'oak'] as const)[(j*3+k*7+Math.floor(k/4))%5]
          box(x,y+.020+b/2,0,.085,b,d-.142,m)
          box(x,y+.074,d/2-.071,.086,.014,.012,gold)
        }
      }
    }else for(const i of [-1,1]){
      box(i*(w/2-.097),h/2,d/2-.088,.058,h-.23,.084,wood)
      frame(i*(w-.175)/4,h/2,d/2-.056,(w-.19)/2,h-.27,kind==='chest'?'leather':'oak')
      oval(i*.084,h/2,d/2-.034,.032,.032,.032,gold)
    }
  }else if(kind==='tree'){
    rod(0,.28,0,.12,.56,wood)
    for(let i=0;i<6;i++){
      const r=w*(.48-.061*i),y=h*(.14+i*.126)
      rod(0,y+h*.109,0,.012,h*.218,i%2?0x174c3a:0x255b40,r)
      for(let k=0;k<14;k++){
        const a=k*Math.PI/7+i
        oval(.95*r*Math.sin(a),y+.05+.025*Math.sin(a*3),.95*r*Math.cos(a),.046,.052,.046,k%3?gold:0xc22838)
      }
    }
    put(new T.OctahedronGeometry(.134),gold,0,h-.135,0)
    for(const i of [-1,1]){
      box(i*.239,.134,.28,.29,.268,.28,i>0?red:blue)
      box(i*.239,.137,.28,.047,.274,.285,gold)
    }
  }else if(kind==='bath'){
    box(0,.019,0,w,.038,d,'ceramic')
    for(const i of [-1,1])for(const j of [-1,1])oval(i*.56,.164,j*.193,.097,.14,.095,gold)
    oval(0,.456,0,.94,.326,.426,stone)
    put(new T.TorusGeometry(.42,.031,8,48).rotateX(Math.PI/2).scale(2.11,1,1),gold,0,.707,0)
    oval(0,.743,0,.86,.047,.387,0x89bdd0)
    rod(-.87,.57,0,.035,1,gold)
    box(-.77,1.04,0,.23,.052,.052,gold)
  }else if(kind==='painting'){
    // A winter landscape in relief
    frame(0,1.79,-.011,w,1.22,0x264572)
    for(let i=-2;i<=2;i++){
      const b=.27+.11*Math.cos(i*2.9)
      put(new T.ConeGeometry(.184,b,4).scale(1,1,.021),0xc8d5ef,i*.201,1.25+b/2,.039)
    }
    oval(.26,2.08,.039,.117,.117,.004,gold)
  }else if(kind==='telescope'){
    for(let i=0;i<3;i++)
      put(new T.CylinderGeometry(.026,.032,.98,8).rotateZ(-.265).translate(-.127,.48,0).rotateY(i*2.0944),wood)
    oval(0,1,0,.081,.113,.079,gold)
    const barrel=(offset:number,r:number,l:number,m:Surface)=>
      put(new T.CylinderGeometry(r,r,l,16).translate(0,offset,0).rotateX(1.13),m,0,1.166,0)
    barrel(0,.084,1.15,gold)
    barrel(.13,.106,.54,blue)
    barrel(.52,.123,.095,gold)
    barrel(.574,.098,.009,0x2b5172)
  }else if(kind==='oven'){
    box(0,.58,0,w,1.16,d,stone)
    frame(0,.56,d/2-.05,.92,.72,0x211926)
    for(const i of [-1,1])rod(i*.288,1.288,0,.185,.256,0xbc7142)
  }else{
    const height=kind==='coffee'?.425:kind==='nightstand'?.59:.79
    legs(height-.07)
    box(0,height-.123,0,w-.09,.16,d-.088,wood)
    box(0,height-.081,0,w,.036,d,gold)
    box(0,height-.0325,0,w,.065,d,['island','counter','vanity'].includes(kind)?stone:'oak',.024)
    if(kind==='dinner'){
      box(0,height+.007,0,.29,.014,d,red)
      for(const z of [-.88,0,.88])for(const i of [-1,1]){
        rod(i*.325,height+.016,z,.16,.034,'ceramic')
        rim(i*.325,height+.034,z,.144,.008,gold)
        rod(i*.273,height+.098,z+.236,.016,.19,gold)
        oval(i*.273,height+.214,z+.236,.056,.064,.056,'ceramic')
      }
      vase(0,height,0)
      for(const z of [-.74,.74])candle(0,height,z)
    }else if(kind==='tea'||kind==='coffee'){
      for(const i of [-1,1]){
        rod(i*.193,height+.008,0,.116,.017,stone)
        rod(i*.193,height+.077,0,.071,.122,'ceramic',.05)
        rim(i*.193,height+.138,0,.067,.006,gold)
      }
    }else if(kind==='gallery'||kind==='letters'){
      for(const i of [-1,1]){
        box(i*w*.23,1.084,-.177,.074,.606,.084,wood)
        box(i*w*.23,.827,-.136,w*.34,.066,.165,gold)
        frame(i*w*.23,kind==='gallery'?1.477:1.21,-.132,w*.392,kind==='gallery'?1.02:.54,'paper')
        paper(i*w*.212,height,.081)
      }
      candle(0,height,.023)
    }else if(kind==='vanity'){
      for(const i of [-1,1])box(i*w*.31,.858,-d/2+.048,.055,.14,.073,gold)
      frame(0,1.478,-d/2+.04,w*.71,1.28,0x94aec3)
      candle(.53,height,.11)
    }else if(kind==='desk'){
      box(-.095,height+.009,.03,.89,.018,.61,'paper')
      for(let k=0;k<10;k++){
        const a=k*.49
        put(new T.BoxGeometry(.105,.005,.014).rotateY(-a),0x7b6441,-.12+.19*Math.sin(a),height+.021,.02-.19*Math.cos(a))
      }
      rim(.202,height+.024,.17,.077,.008,gold)
      put(new T.OctahedronGeometry(.068).scale(.45,.12,1),blue,.202,height+.026,.17)
      candle(-.84,height,-.17)
      for(let j=0;j<4;j++)box(.63,height+.038+j*.077,.033,.451,.077,.31,j%2?'bookCloth':'leather')
    }else if(kind==='chart'){
      box(0,height+.011,0,.71,.022,.49,blue)
      for(let j=0;j<17;j++)oval(.28*Math.cos(j*3),height+.028,.185*Math.sin(j*2),.013,.01,.013,gold)
      rim(0,height+.03,0,.209,.009,gold)
    }else if(kind==='counter'||kind==='island'){
      const count=kind==='counter'?6:4
      for(let k=0;k<count;k++){
        const x=(k+.5)*(w-.22)/count-w/2+.11
        frame(x,.38,d/2-.08,(w-.22)/count-.015,.58,'oak')
        oval(x,.54,d/2-.032,.03,.03,.03,gold)
      }
      box(0,.38,-d/2+.14,w-.19,.65,.063,wood)
      for(const i of [-1,0,1]){
        rod(i*w*.29,height+.16,0,.21,.32,0xb36845,.17)
        rim(i*w*.29,height+.32,0,.2,.018,gold)
        for(const side of [-1,1])put(new T.TorusGeometry(.061,.013,5,14),gold,i*w*.29+side*.231,height+.237,0)
      }
    }else if(kind==='nightstand'){
      rod(0,height+.097,0,.041,.194,gold,.099)
      rod(0,height+.266,0,.097,.183,white,.152)
      rim(0,height+.176,0,.151,.009,gold)
      oval(0,height+.384,0,.035,.046,.035,gold)
    }else vase(0,height,0)
  }
}

export function furnish(root:T.Group,materials:Map<Finish,T.MeshStandardMaterial>){
  const bySurface=new Map<Surface,T.BufferGeometry[]>()
  for(const piece of layout)modelPiece(piece,(g,m)=>{
    if(!bySurface.has(m))bySurface.set(m,[])
    bySurface.get(m)!.push(g)
  })
  for(const [m,parts] of bySurface){
    const mat=typeof m==='number'?new T.MeshStandardMaterial({color:m}):materials.get(m)!
    const mesh=new T.Mesh(mergeGeometries(parts),mat)
    mesh.name='Residence • '+m
    root.add(mesh)
  }
}
