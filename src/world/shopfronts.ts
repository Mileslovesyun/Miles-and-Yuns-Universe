import * as T from 'three'
import { houses } from './layout'

const names = [
  'Gingerbread Bakery',
  'Christmas Florist',
  'The Wool Shop',
  'Lantern Inn',
  'Toymaker',
  'Clockmaker',
  'Alpine Guesthouse',
  'The Bookshop',
  'Snowdrop Café',
  'Pine & Post',
  'The Weavers',
  'Moonpine Lodge',
]

export function shopfronts(scene: T.Scene) {
  const smoke: number[] = []
  houses.forEach(([x, z, w, d, h, r, q], i) => {
    const a = (q * Math.PI) / 2
    const board = document.createElement('canvas')
    board.width = 512
    board.height = 88
    const ctx = board.getContext('2d')!
    ctx.fillStyle = i % 2 ? '#193533' : '#622936'
    ctx.fillRect(0, 0, 512, 88)
    ctx.strokeStyle = '#cca166'
    ctx.lineWidth = 4
    ctx.strokeRect(6, 6, 500, 76)
    ctx.fillStyle = '#ffdea2'
    ctx.font = 'bold 43px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText(names[i], 256, 58, 462)
    const texture = new T.CanvasTexture(board)
    texture.colorSpace = T.SRGBColorSpace
    texture.anisotropy = 4
    const mesh = new T.Mesh(
      new T.PlaneGeometry(2.56, 0.44),
      new T.MeshBasicMaterial({ map: texture }),
    )
    mesh.position.set(
      x + Math.sin(a) * (d / 2 + 1.17),
      2.66,
      z + Math.cos(a) * (d / 2 + 1.17),
    )
    mesh.rotation.y = a
    scene.add(mesh)
    if (i % 3 !== 1) {
      const u = w * 0.26 * (i % 2 ? -1 : 1)
      for (let j = 0; j < 12; j++)
        smoke.push(
          x + u * Math.cos(a) - 1.6 * Math.sin(a),
          h + r * 1.02 + 0.82,
          z - u * Math.sin(a) - 1.6 * Math.cos(a),
        )
    }
  })
  // Counter positions follow the spacing of the cups in finishes.py.
  for (let j = 0; j < 6; j++) {
    const z = 3 + ((j + 0.5) / 6 - 0.5) * 2.96 + 0.047 * Math.sin(j * 3.51)
    for (let k = 0; k < 12; k++)
      smoke.push(13.74 - 0.073 * Math.cos(j * 2), 1.327, z)
  }
  const geo = new T.BufferGeometry()
  const time = { value: 0 }
  geo.setAttribute('position', new T.Float32BufferAttribute(smoke, 3))
  geo.setAttribute(
    'phase',
    new T.Float32BufferAttribute(
      Array.from({ length: smoke.length / 3 }, (_, j) => j / 12),
      1,
    ),
  )
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time },
    vertexShader: `attribute float phase; uniform float time; varying float age;
   void main(){
     age=fract(phase+time*.135);
     vec3 p=position+vec3(2.1*age*age+.22*sin(phase*13.+time)*age,4.6*age,0.);
     float scale=1.;
     if(position.y<2.){
       age=fract(phase*1.17+time*.49);
       p=position+vec3(.03*sin(time*3.+phase*3.),age*.39,.058*sin(phase*5.+time*2.)*age);
       scale=.087;
     }
     vec4 v=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*v;
     gl_PointSize=clamp(780.*scale*(.65+age*2.5)/max(1.,-v.z),1.,200.);
   }`,
    fragmentShader: `varying float age;
   void main(){gl_FragColor=vec4(.79,.82,.96,.095*(1.-smoothstep(.02,.5,length(gl_PointCoord-.5)))*(1.-age));}`,
  })
  const cloud = new T.Points(geo, material)
  scene.add(cloud)
  return (t: number, plan: boolean) => {
    time.value = t
    cloud.visible = !plan
  }
}
