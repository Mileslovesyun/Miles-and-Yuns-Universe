import { unwrap, checker, finishCastle } from './masonry'
import { estate } from './estate'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// A translucent study material. The arcs on the glass are actual framing in the GLB.
function glazing(winter: T.IUniform<T.Vector3>) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    fog: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), winter },
    vertexShader: `
     #include <fog_pars_vertex>
     varying vec3 normalWorld; varying vec3 world;
     void main(){
       normalWorld=normalize(mat3(modelMatrix)*normal);
       vec4 p=modelMatrix*vec4(position,1.);
       world=p.xyz;
       vec4 mvPosition=viewMatrix*p;
       gl_Position=projectionMatrix*mvPosition;
       #include <fog_vertex>
     }`,
    fragmentShader: `
     #include <fog_pars_fragment>
     uniform vec3 winter;
     varying vec3 normalWorld; varying vec3 world;
     void main(){
       vec3 n=normalize(normalWorld);
       vec3 v=normalize(cameraPosition-world);
       vec3 r=reflect(-v,n);
       float edge=pow(1.-abs(dot(n,v)),3.);
       vec3 col=mix(vec3(.085,.28,.48),vec3(.48,.77,.93),smoothstep(-.55,.4,r.y));
       float light=pow(max(0.,dot(r,normalize(vec3(-.65,.58,.59)))),14.);
       col+=light*vec3(.74,.81,.9)+vec3(.29,.32,.35)*edge;
       col*=vec3(1.)+winter.x*vec3(.45,.29,.17)+winter.y*vec3(.55,-.09,-.31)-winter.z*vec3(.68,.55,.35);
       gl_FragColor=vec4(col, .29+edge*.42+light*.18);
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`,
  })
}

// The upper pad sits in a rough rock ledge. Only mass and extent are established here.
function hillside() {
  const group = new T.Group()
  const rocks: T.BufferGeometry[] = [],
    pines: T.BufferGeometry[] = []
  const tints = [0x81899e, 0x636c83, 0x9b9dae, 0xb8bbca]
  let seed = 127
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function part(out: T.BufferGeometry[], geo: T.BufferGeometry, col: number) {
    const g = geo.index ? geo.toNonIndexed() : geo
    const data = new Float32Array(g.attributes.position.count * 3)
    const color = new T.Color(col)
    for (let i = 0; i < data.length; i += 3) color.toArray(data, i)
    g.setAttribute('color', new T.BufferAttribute(data, 3))
    out.push(g)
  }
  function rock(x: number, z: number, h: number, r: number, base = -25) {
    const v = new T.DodecahedronGeometry(1)
    const rot = rand() * Math.PI
    const geo = v
      .rotateY(rot)
      .scale(r, (h - base) * 0.57, r * 0.94)
      .translate(x, (h + base) / 2 - 0.04 * (h - base), z)
    part(rocks, geo, tints[Math.floor(rand() * 4)])
    part(
      rocks,
      new T.DodecahedronGeometry(0.88)
        .rotateY(rot)
        .scale(r * 0.89, r * 0.19, r * 0.88)
        .translate(x, h - 0.19 * r, z),
      0xe4ebf9,
    )
  }
  // Branch shelves change height, breadth and azimuth independently. Snow
  // lies on the upper fan of each shelf, exposing the darker drooping tips.
  const firVertices: number[] = [],
    firColors: number[] = []
  function pine(x: number, z: number, y: number, h: number) {
    const fan = (points: number[][], tint: number) => {
      const rgb = new T.Color(tint).toArray()
      for (const p of points) {
        firVertices.push(...p)
        firColors.push(...rgb)
      }
    }
    part(
      pines,
      new T.CylinderGeometry(
        0.007 * h,
        0.023 * h,
        0.76 * h + 0.62,
        7,
      ).translate(x, y + h * 0.29 - 0.31, z),
      0x54372a,
    )
    for (let i = 0; i < 10; i++) {
      const t = i / 10,
        n = 15 - i
      for (let j = 0; j < n; j++) {
        const a = 2 * Math.PI * (j / n + i * 0.375 + h)
        const variation = Math.sin(j * 91 + i * 24 + h)
        const r = (0.22 - 0.199 * t) * (1 + 0.116 * variation)
        const base = 0.07 + t * 0.93 + 0.019 * Math.sin(72 * a)
        const point = (turn: number, dist: number, up: number) => [
          x + h * r * dist * Math.cos(a + turn),
          y + h * (base + up),
          z + h * r * dist * Math.sin(a + turn),
        ]
        const tip = point(0, 1, 0),
          left = point(4.8 / n, 0.67, 0.029),
          right = point(-4.8 / n, 0.67, 0.029),
          top = point(0, 0.01, 0.208 - t * 0.064)
        const green = variation > 0 ? 0x204740 : 0x183a3e
        fan([tip, left, top, tip, top, right], green)
        const crest = point(0, 0.62, 0.122 - t * 0.05),
          nose = point(0, 0.9, 0.033),
          l = point(4.62 / n, 0.66, 0.055),
          rgt = point(-4.62 / n, 0.66, 0.055)
        if (variation > -0.92)
          fan(
            [
              nose,
              l,
              crest,
              nose,
              crest,
              rgt,
              l,
              top,
              crest,
              crest,
              top,
              rgt,
              nose,
              tip,
              l,
              tip,
              nose,
              rgt,
            ],
            0xeaf3ff,
          )
      }
    }
  }
  for (let j = 0; j < 36; j++) {
    const x = -17 + (40 * j) / 35
    if (Math.abs(x + 5) > 4.2)
      rock(x, 14, -0.28 - rand() * 0.67, 0.9 + rand() * 0.82, -5.5)
    if (Math.abs(x + 5) > 7.5)
      rock(x, 35.1, -5.45 - rand() * 1.25, 2.1 + rand() * 2.4)
    rock(x, -19.8, -0.36 - rand(), 3 + 2 * rand())
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 31; j++) {
      const z = -19 + j * 1.75
      const x = z < 15 ? (s < 0 ? -19.5 : 27.65) : 3 + s * (20 + rand() * 0.5)
      const h = (z < 14 ? 0 : -5) - 0.4 - rand() * 0.83
      rock(x, z, h, 3 + rand() * 2)
      if (j % 3 === 0) pine(x, z, h - 0.76, 4 + rand() * 6)
    }
  }
  for (const [x, z, h] of [
    [-18.9, 4.7, 8],
    [-11.7, 9.65, 5],
    [-19, 11, 7],
    [19.87, -3, 8],
    [19, -8, 10],
    [13, -12, 6],
    [-10, -10, 9],
    [-4.2, -13.1, 5],
  ]) {
    pine(x, z, 0, h)
  }
  for (const [x, z, h] of [
    [-14, 18, 7],
    [-11, 17, 4],
    [0, 15.35, 3.2],
    [1, 15, 2],
    [20.7, 17, 6],
    [20, 19, 3.4],
  ])
    pine(x, z, -5, h)
  for (const [x, z, h] of [
    [-9, 10, 3.6],
    [-1.46, 10.29, 2.27],
    [8.08, 10, 3.4],
    [12, 10, 3.8],
    [2.32, 10, 2.31],
    [-12, 24, 6.8],
    [-13, 30, 9.4],
    [21.5, 26, 5],
  ]) {
    pine(x, z, z < 14 ? 0 : -5, h)
  }
  for (let i = 0; i < 95; i++) {
    const a = (i * Math.PI * 2) / 95
    rock(
      10.2 + 8.08 * Math.sin(a),
      23.8 + 6.36 * Math.cos(a),
      -4.81 + rand() * 0.24,
      0.29 + rand() * 0.32,
      -5.34,
    )
  }
  for (const sign of [-1, 1])
    for (let i = 0; i < 17; i++) {
      const z = 14 + i * 0.77
      const step = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
      rock(
        -5 + sign * (3.15 + 0.45 * rand()),
        z,
        step - 0.25 - rand() * 0.72,
        0.9 + rand() * 0.62,
        -6.9,
      )
    }
  // Tumbled ledges and snow pillows break up both retaining walls.
  function shrub(x: number, z: number, y: number, r: number) {
    for (let i = 0; i < 4; i++) {
      const angle = i * 2.4
      const px = x + r * 0.52 * Math.cos(angle),
        pz = z + r * 0.52 * Math.sin(angle)
      const h = r * (0.48 + rand() * 0.42)
      part(
        rocks,
        new T.IcosahedronGeometry(1)
          .scale(0.61 * r, h, 0.61 * r)
          .translate(px, y, pz),
        i % 2 ? 0x234639 : 0x193a35,
      )
      part(
        rocks,
        new T.IcosahedronGeometry(1)
          .scale(0.56 * r, 0.39 * h, 0.56 * r)
          .translate(px, y + 0.67 * h, pz),
        0xe2edff,
      )
    }
  }
  for (let i = 0; i < 54; i++) {
    const x = -16 + i * 0.72
    if (Math.abs(x + 5) < 3.76) continue
    const z = 14.78 + rand() * 0.36
    const lip = -0.23 - rand() * 0.44
    rock(x, z, lip, 0.72 + rand() * 0.45, -2.55)
    rock(x, z, -2.25 + rand() * 1.27, 0.74 + rand() * 0.55, -4.41)
    rock(x, z + 0.2, -4.32 + rand() * 0.87, 0.64 + rand() * 0.55, -5.7)
    if (i % 3 !== 0) shrub(x, z, lip - 0.01, 0.51 + rand() * 0.48)
    if (i % 2 === 0) shrub(x, z + 0.22, -4.87, 0.52 + rand() * 0.37)
    if (i % 7 === 0) pine(x, z, -4.96, 2.9 + rand() * 1.86)
  }
  for (let i = 0; i < 42; i++) {
    const x = -16 + i * 0.94
    if (Math.abs(x + 5) < 4.85) continue
    const z = 35.42 + rand()
    rock(x, z, -5.04 + rand() * 0.49, 1.7 + rand() * 1.4)
    rock(x, z + 1.54, -6.41 + rand(), 1.69 + rand() * 1.5)
    shrub(x, z, -4.96, 0.67 + rand() * 0.7)
    if (i % 5 === 0)
      pine(
        x,
        z,
        -5.22,
        x > 1 && x < 14 ? 1.15 + rand() * 0.66 : 2.55 + rand() * 2.92,
      )
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 11; i++) {
      const z = 14.9 + i * 0.97,
        x = -5 + side * (3.15 + rand() * 0.65)
      const h = -0.5 * (Math.min(5, z - 14) + Math.max(0, z - 21))
      shrub(x, z, h - 0.37, 0.63 + rand() * 0.54)
      if (i % 4 === 0) pine(x, z, h - 0.77, 1.91 + rand())
    }
  // A distant hillside settlement behind the west ridge, outside the walk.
  const lights: number[] = []
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 21; i++) {
      const x = -72 - i * 2.76 - j * 4.21 + rand() * 1.9,
        z = -46 + i * 2.52 - j * 3.72 + rand() * 1.74
      const y =
        -17 + 1.91 * j + 1.68 * Math.sin(i * 0.45 + j * 0.56) + rand() * 1.57
      const spire = i === 13 && j === 4
      const h = spire ? 11 : 1.55 + rand() * 1.75,
        rise = spire ? 7 : 0.85 + rand() * 1.87
      part(
        rocks,
        new T.ConeGeometry(14, 31, 5).translate(x, y - 15.5, z),
        0x687a93,
      )
      part(
        rocks,
        new T.BoxGeometry(2.74, h + 4, 2.74).translate(x, y + (h - 4) / 2, z),
        0x8b7566,
      )
      part(
        rocks,
        new T.CylinderGeometry(spire ? 0 : rand() * 0.72, 2.27, rise, 4)
          .rotateY(Math.PI * 0.25)
          .scale(1 + rand() * 0.32, 1, 1 + rand() * 0.3)
          .translate(x, y + h + rise / 2, z),
        spire ? 0x253653 : rand() < 0.35 ? 0x869bbc : 0xe1ecfe,
      )
      if (rand() < 0.69)
        part(
          rocks,
          new T.ConeGeometry(0.93, 5, 5).translate(
            x + 1.88,
            y + 0.69,
            z + 1.22,
          ),
          0x203749,
        )
      for (const k of [-0.68, 0.68]) {
        lights.push(x + 1.4, y + h - 0.88, z + k, x + k, y + h - 0.88, z + 1.4)
        if (h > 2.4)
          lights.push(x + 1.4, y + h - 2, z + k, x + k, y + h - 2, z + 1.4)
      }
    }
  for (let i = 0; i < 27; i++) {
    const z = 5 + i * 1.14,
      x = (z < 15 ? 26.95 : 24.2) + rand() * 1.85
    const top = (z < 14 ? 0 : -5) - rand() * 0.88
    rock(x, z, top, 1.45 + rand(), top - 5)
    rock(x + 1.55, z, top - 2.41, 1.44 + rand(), top - 9)
    shrub(x, z, top, 0.71 + rand() * 0.77)
    if (i % 4 === 0) pine(x, z, top - 0.39, 1.77 + rand() * 2.23)
  }
  for (let i = 0; i < 11; i++) {
    const x = 21.8 + i * 0.38
    rock(x, 14.68, -0.31 - rand() * 0.83, 1.44 + rand() * 0.45, -6.3)
    rock(x, 15.31, -2.35 - rand(), 1.53, -8)
    shrub(x, 14.7, -0.65, 0.86)
  }
  const distant = new T.BufferGeometry()
  distant.setAttribute('position', new T.Float32BufferAttribute(lights, 3))
  group.add(
    new T.Points(
      distant,
      new T.PointsMaterial({ color: 0xffd49a, size: 0.88, fog: false }),
    ),
  )
  const branches = new T.BufferGeometry()
  branches.setAttribute(
    'position',
    new T.Float32BufferAttribute(firVertices, 3),
  )
  branches.setAttribute('color', new T.Float32BufferAttribute(firColors, 3))
  branches.computeVertexNormals()
  const foliage = new T.Mesh(
    branches,
    new T.MeshStandardMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      flatShading: true,
    }),
  )
  foliage.name = 'Alpine firs'
  foliage.receiveShadow = foliage.castShadow = true
  group.add(foliage)
  for (const arr of [rocks, pines]) {
    const m = new T.Mesh(
      mergeGeometries(arr),
      new T.MeshStandardMaterial({ vertexColors: true, flatShading: true }),
    )
    m.castShadow = m.receiveShadow = true
    group.add(m)
  }
  return group
}

export async function castle(loader: GLTFLoader, winter = { value: new T.Vector3() }) {
  if (new URLSearchParams(location.search).has('interior')) {
    const { assemble } = await import('../interior/assembly')
    return assemble(buildShell(loader,winter))
  }
  return (await buildShell(loader,winter)).model
}

async function buildShell(loader:GLTFLoader,winter:T.IUniform<T.Vector3>){
  const source = (await loader.loadAsync('/assets/castle/moonpine-D.glb')).scene
  const model = new T.Group()
  const glass = glazing(winter)
  // Preserve named parts in Blender and GLB, but submit static solids by material.
  // Sort the three glazed shells independently for back-to-front blending.
  const parts = new Map<T.Material, T.BufferGeometry[]>()
  source.updateMatrixWorld()
  source.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return
    const geometry = unwrap(
      obj.geometry.clone().applyMatrix4(obj.matrixWorld),
      obj.name,
    )
    if (obj.material.name === 'Glazing') {
      const pane = new T.Mesh(geometry, glass)
      pane.name = obj.name
      model.add(pane)
      return
    }
    const group = parts.get(obj.material) ?? []
    group.push(geometry)
    parts.set(obj.material, group)
  })
  for (const [material, group] of parts) {
    if (material.name === 'Ice' && material instanceof T.MeshStandardMaterial) {
      material.roughness = 0.23
      material.color.set('#6994b7')
    }
    const mesh = new T.Mesh(mergeGeometries(group), material)
    mesh.name = material.name
    mesh.castShadow = mesh.receiveShadow = true
    model.add(mesh)
  }
  model.add(hillside())
  const details = new T.Group()
  details.name = 'Castle architecture'
  estate(details)
  model.add(details)
  if (Number(new URLSearchParams(location.search).get('stage') || 11) >= 8)
    await finishCastle(model)
  if (new URLSearchParams(location.search).get('stage') === '7') {
    const map = checker()
    model.traverse((o) => {
      if (
        o instanceof T.Mesh &&
        o.material instanceof T.MeshStandardMaterial &&
        o.material.name
      )
        o.material.map = map
    })
  }
  model.position.set(35, 25, -245)
  return {model,details}
}
