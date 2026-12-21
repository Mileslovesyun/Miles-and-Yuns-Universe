import { liningDepth } from '../interior/occlusion'
import { daylight, lightRooms, sheltered } from './daylight'
import { addApproach } from '../world/approach'
import { snowman } from '../world/snowman'
import { winterPaving, stallSigns } from '../world/promenade'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { shopfronts } from '../world/shopfronts'
import { grove } from '../world/evergreen'
import { surfaces } from '../world/surfaces'
import { festival } from '../world/festival'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { masses } from '../world/layout'

export async function createScene() {
  const scene = new T.Scene()
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  let light = daylight(18)
  const winter = { value: light.weights }
  // Overlap the interior worker and texture requests with the village load.
  // Attach the residence only at the original scene insertion point.
  const requestCastle = () => import('../world/castle').then(({ castle }) => castle(loader, winter))
  const earlyCastle = new URLSearchParams(location.search).has('interior') ? requestCastle() : undefined
  // loadCastle awaits the original promise and reports errors through init.
  earlyCastle?.catch(() => {})
  const [gltf, square, { finish, maps }] = await Promise.all([
    loader.loadAsync('/assets/kit.glb'),
    loader.loadAsync('/assets/village/central.glb'),
    surfaces(),
  ])
  square.scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.material = finish(o.material)
      o.receiveShadow = o.castShadow = true
    }
  })
  const village = new T.Group()
  scene.add(square.scene)
  grove(scene)
  const smoke = shopfronts(scene)
  const halo = festival(scene)
  stallSigns(scene)
  snowman(scene)
  const frost = winterPaving()
  function paving(w: number, d: number, y: number, round = false) {
    const geo = round
      ? new T.CircleGeometry(w / 2, 96)
      : new T.PlaneGeometry(w, d)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * w) / 2, (uv.getY(i) * d) / 2)
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: round ? 0xb9adac : 0x9da0b4,
        map: maps.cobble,
        normalMap: maps['cobble-normal'],
        normalScale: new T.Vector2(0.37, 0.37),
        roughness: 0.72,
      }),
    )
    frost(m.material)
    m.receiveShadow = true
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    scene.add(m)
  }
  paving(8, 94, 0.015)
  paving(42, 42, 0.028)
  paving(25, 25, 0.047, true)
  const batch = new Map<string, typeof masses>()
  for (const m of masses) {
    if (
      m.part === 'Gable' ||
      m.part === 'Hip' ||
      m.part === 'Scale' ||
      m.part === 'Fir' ||
      (m.part === 'Block' && m.z > -45 && m.w < 100) ||
      m.color === '#d4d7e6'
    )
      continue
    const key = m.part
    const group = batch.get(key) ?? []
    group.push(m)
    batch.set(key, group)
  }
  const mat = new T.MeshStandardMaterial({ roughness: 0.95, flatShading: true })
  const pose = new T.Object3D()
  for (const [part, group] of batch) {
    const src = gltf.scene.getObjectByName(group[0].part) as T.Mesh
    const geo = src.geometry.clone().applyMatrix4(src.matrixWorld)
    const mesh = new T.InstancedMesh(geo, mat, group.length)
    group.forEach((m, i) => {
      pose.position.set(m.x, m.y, m.z)
      pose.scale.set(m.w, m.h, m.d)
      pose.rotation.y = m.angle
      pose.updateMatrix()
      mesh.setMatrixAt(i, pose.matrix)
      mesh.setColorAt(i, new T.Color(m.color))
    })
    mesh.receiveShadow = mesh.castShadow = true
    if (part === 'Block') mesh.name = 'Base ground'
    scene.add(mesh)
  }
  // Cull the village as a unit on the far side of the hill.
  for (const obj of [...scene.children]) {
    if (obj.name !== 'Base ground') village.add(obj)
  }
  scene.add(village)
  addApproach(scene, maps)
  const haze = new T.FogExp2(0x63729e, 0.007)
  scene.fog = haze
  const hour = { value: 18 }
  const hemisphere = new T.HemisphereLight(0xb9caff, 0xcda6ca, 1.42)
  scene.add(hemisphere)
  const sun = new T.DirectionalLight(0xffddcf, 1.23)
  sun.position.set(-32, 42, 15)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -48,
    right: 48,
    top: 48,
    bottom: -48,
    near: 0.1,
    far: 125,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.00018
  scene.add(sun, sun.target)
  const sky = new T.Mesh(
    new T.SphereGeometry(650, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms: { winter, hour },
      depthWrite: false,
      vertexShader: `varying vec3 ray;
 void main(){ ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }`,
      fragmentShader: `varying vec3 ray;
 uniform vec3 winter;
 uniform float hour;
 void main(){
 vec3 d=normalize(ray);
 float t=smoothstep(-.06,.48,d.y);
 vec3 color=mix(vec3(.74,.32,.24),vec3(.105,.135,.33),smoothstep(-.05,.24,d.y));
 color=mix(color,vec3(.009,.025,.096),t);
 vec3 moonDir=vec3(.265+.16*smoothstep(55.,160.,-cameraPosition.z),.415,-1.);
 float moon=distance(d,normalize(moonDir));
 if(hour==18.) {
 color+=vec3(1.,.77,.48)*(.23*exp(-moon*13.)+1.-smoothstep(.039,.04,moon));
 } else {
   float phase=hour*6.2831853/24.;
   float dusk=1.-dot(winter,vec3(1.));
   vec3 noon=mix(vec3(.84,.91,1.),vec3(.075,.29,.67),t);
   vec3 gold=mix(vec3(1.,.36,.115),vec3(.055,.075,.23),t);
   vec3 dark=mix(vec3(.048,.077,.18),vec3(.002,.006,.035),t);
   float sun=distance(d,normalize(vec3(sin(phase),-cos(phase),.35)));
   float lunar=distance(d,normalize(mix(moonDir,vec3(-sin(phase),cos(phase),-1.),winter.z)));
   vec3 halo=vec3(1.,.85,.60)*(.34*exp(-sun*11.)+1.-smoothstep(.042,.044,sun));
   vec3 moonGlow=(vec3(1.,.77,.48)*dusk+vec3(.75,.86,1.)*winter.z)
     *((.23+.12*winter.z)*exp(-lunar*13.)+1.-smoothstep(.039,.04,lunar));
   color=color*dusk+noon*winter.x+gold*winter.y+dark*winter.z+halo*(winter.x+winter.y)+moonGlow;
 }
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  // The two skylines share one low-poly silhouette and one draw call.
  const ridges = new T.InstancedMesh(
    new T.ConeGeometry(65, 1, 6),
    new T.MeshStandardMaterial({ color: 0x8290ae, flatShading: true }),
    84,
  )
  ridges.count = 0
  function peak(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const matrix = new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z)
    ridges.setMatrixAt(ridges.count++, matrix)
  }
  for (let i = 0; i < 42; i++) {
    const a = i * 2.4,
      h = 35 + 43 * Math.sin(i * 32) ** 2
    const x = Math.cos(a) * 200,
      z = Math.sin(a) * 200
    if (Math.abs(x) > 65 || z > 0) peak(x, h / 2 - 12, z, 1, h, 1)
    const u = 35 + Math.cos(a) * 233,
      v = -245 + Math.sin(a) * 218
    if (v < -245 || Math.abs(u) > 123)
      peak(u, h * 0.32 - 7, v, 1.6, h * 0.66, 1.45)
  }
  scene.add(ridges)
  // Keep the valley floor continuous beneath the extended northern skyline.
  const valley = new T.Mesh(
    new T.PlaneGeometry(1250, 1250),
    new T.MeshStandardMaterial({ color: 0xcbd4e9 }),
  )
  valley.rotation.x = -Math.PI / 2
  valley.position.set(0, -0.23, -175)
  scene.add(valley)
  const flake = new T.BufferGeometry()
  const xyz = Array.from({ length: 4600 }, (_, i) => [
    Math.sin(i * 139.71) * 31,
    (i * 0.7539) % 21,
    Math.sin(i * 21.39) * 49,
  ]).flat()
  flake.setAttribute('position', new T.Float32BufferAttribute(xyz, 3).setUsage(T.DynamicDrawUsage))
  const snow = new T.Points(
    flake,
    new T.ShaderMaterial({
      uniforms: { winter },
      transparent: true,
      depthWrite: false,
      vertexShader: `void main(){
       vec4 mv=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*mv;
       gl_PointSize=clamp(24./max(1.,-mv.z),1.2,7.);
    }`,
      fragmentShader: `uniform vec3 winter; void main(){gl_FragColor=vec4(vec3(1.,.98,.94)-winter.z*vec3(.38,.28,.11)-winter.y*vec3(0.,.13,.22),.78*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`,
    }),
  )
  scene.add(snow)
  let adjustDepth: ReturnType<typeof liningDepth> | undefined
  let rooms: T.Object3D | undefined
  let architecture: T.Object3D | undefined,
    firs: T.Object3D | undefined,
    reflection: T.Object3D | undefined,
    glow: T.Object3D | undefined
  async function loadCastle() {
    const residence = await (earlyCastle ?? requestCastle())
    architecture = residence.getObjectByName('Castle architecture')
    firs = residence.getObjectByName('Alpine firs')
    reflection = residence.getObjectByName('Pond reflection')
    glow = residence.getObjectByName('Lantern glow')
    rooms = residence.getObjectByName('Interior • spatial study')
    if (rooms) {
      lightRooms(rooms, winter)
      if (architecture) adjustDepth = liningDepth(residence, architecture)
    }
    scene.add(residence)
    shadowZone = -1
  }
  let shadowZone = -1
  return {
    scene,
    loadCastle,
    setHour(value: number) {
      light = daylight(value)
      hour.value = light.h
      winter.value = light.weights
      hemisphere.color.copy(light.sky)
      hemisphere.groundColor.copy(light.ground)
      hemisphere.intensity = 1.42 * light.fill
      sun.color.copy(light.direct)
      shadowZone = -1
    },
    update(
      time: number,
      map: boolean,
      camera: T.Camera,
      renderer: T.WebGLRenderer,
      quality: string,
      showSnow: boolean,
    ) {
      const eye = camera.position
      adjustDepth?.(!!rooms?.visible && !map, eye.x - 35, eye.y - 25, eye.z + 245)
      if (architecture) architecture.visible = eye.z < -60
      if (firs) firs.visible = eye.z < -65
      if (reflection)
        reflection.visible =
          quality !== 'low' && !map && eye.z < -128 && eye.z > -275
      if (glow) glow.visible = !map && eye.z < -70
      const zone = eye.z < -134 ? 1 : 0
      if (zone !== shadowZone) {
        shadowZone = zone
        sun.target.position.set(zone ? 35 : 0, zone ? 25 : 0, zone ? -240 : 0)
        sun.position
          .copy(sun.target.position)
          .add(zone ? light.castle : light.sun)
        sun.intensity = (zone ? 1.78 : 1.23) * light.key
        renderer.shadowMap.needsUpdate = true
      }
      village.visible =
        eye.z > -100 || camera.getWorldDirection(new T.Vector3()).z > 0.2
      const ascent = T.MathUtils.smootherstep(-eye.z, 47, 154)
      haze.density = T.MathUtils.lerp(0.007, 0.0046, ascent) * light.haze
      haze.color.copy(light.valley).lerp(light.mountain, ascent)
      if (map) scene.fog = null
      else scene.fog = haze
      const follow = T.MathUtils.smootherstep(-eye.z, 36, 65)
      snow.position.set(
        eye.x * follow,
        Math.max(0, eye.y - 8) * follow,
        eye.z * follow,
      )
      smoke(time, map)
      halo.visible = !map
      snow.visible = !map && showSnow
      flake.setDrawRange(
        0,
        quality === 'low' ? 1200 : quality === 'balanced' ? 3100 : 4600,
      )
      if (!snow.visible) return
      const pos = flake.attributes.position as T.BufferAttribute
      const count = flake.drawRange.count
      for (let i = 0; i < count; i++)
        pos.setY(i, (xyz[i * 3 + 1] + 21 - (time % 21)) % 21)
      snow.position.x += 0.45 * Math.sin(time * 0.34)
      if (rooms?.visible) {
        // Reject flakes within the connected building while doors are open.
        for (let i = 0; i < count; i++) {
          const x = pos.getX(i) + snow.position.x - 35,
            z = pos.getZ(i) + snow.position.z + 245
          const y = pos.getY(i) + snow.position.y - 25
          if (sheltered(x,y,z)) pos.setY(i, -1000)
        }
      }
      pos.clearUpdateRanges()
      pos.addUpdateRange(0, count*3)
      pos.needsUpdate = true
    },
  }
}
