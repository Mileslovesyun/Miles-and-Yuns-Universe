import * as T from 'three'
import { lamps, benches, houses, masses } from './layout'

// Static fixtures share geometry. Radial billboards give small bulbs a soft edge.
export function festival(scene: T.Scene) {
  const batch = new Map<
    string,
    { g: T.BufferGeometry; m: T.Material; items: T.Matrix4[] }
  >()
  const sphere = new T.SphereGeometry(0.5, 9, 6),
    box = new T.BoxGeometry(),
    pole = new T.CylinderGeometry(0.5, 0.5, 1, 10),
    cone = new T.ConeGeometry(0.5, 1, 8)
  const dummy = new T.Object3D()
  function item(
    g: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
  ) {
    const key = g.id + c
    if (!batch.has(key))
      batch.set(key, {
        g,
        m:
          c === 'light'
            ? new T.MeshBasicMaterial({ color: 0xffecac })
            : new T.MeshStandardMaterial({ color: c, roughness: 0.77 }),
        items: [],
      })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    dummy.rotation.y = ry
    dummy.updateMatrix()
    batch.get(key)!.items.push(dummy.matrix.clone())
  }
  const iron = '#222337',
    snow = '#e5efff',
    brass = '#dda349',
    timber = '#9c5532'
  const glows: number[] = [],
    sizes: number[] = []
  function glow(x: number, y: number, z: number, w: number) {
    glows.push(x, y, z)
    sizes.push(w)
  }
  const gradient = document.createElement('canvas')
  gradient.width = gradient.height = 128
  const ctx = gradient.getContext('2d')!
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,152,49,.9)')
  grad.addColorStop(0.4, 'rgba(255,125,30,.39)')
  grad.addColorStop(1, 'rgba(255,95,16,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  const pool = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(gradient),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.52,
  })
  function wash(x: number, z: number, w: number) {
    const m = new T.Mesh(new T.PlaneGeometry(w, w), pool)
    m.position.set(x, 0.066, z)
    m.rotation.x = -Math.PI / 2
    scene.add(m)
  }
  for (const sign of [-1, 1]) {
    for (const end of [-1, 1]) {
      for (let j = 0; j < 17; j++) {
        const z = end * (22.5 + j * 1.25)
        item(box, timber, 4.62 * sign, 0.52, z, 0.14, 1.02, 0.14)
        item(sphere, snow, 4.62 * sign, 1.05, z, 0.27, 0.14, 0.27)
        item(
          sphere,
          snow,
          4.63 * sign,
          0,
          z,
          1.31,
          0.47 + 0.18 * Math.sin(z),
          2.54,
        )
      }
      for (const y of [0.35, 0.78])
        item(box, timber, 4.6 * sign, y, end * 32.5, 0.105, 0.126, 20)
    }
  }
  for (const [x, z] of lamps) {
    for (let j = 0; j < 14; j++) {
      const a = (j * pi) / 7
      item(
        sphere,
        '#175143',
        x + 0.115 * Math.sin(a),
        2.55 + 0.065 * Math.sin(a * 2),
        z + 0.115 * Math.cos(a),
        0.185,
        0.233,
        0.174,
      )
      if (j % 2 === 0)
        item(
          sphere,
          '#df122e',
          x + 0.191 * Math.sin(a),
          2.52 + 0.065 * Math.sin(a * 2),
          z + 0.191 * Math.cos(a),
          0.081,
          0.081,
          0.081,
        )
    }
    item(pole, iron, x, 1.53, z, 0.11, 3.06, 0.11)
    for (const [y, w, h, c] of [
      [0.25, 0.34, 0.49, iron],
      [0.07, 0.51, 0.12, iron],
      [0.53, 0.24, 0.064, brass],
      [2.6, 0.18, 0.09, brass],
      [2.87, 0.46, 0.1, iron],
      [3.57, 0.64, 0.1, iron],
    ] as const)
      item(pole, c, x, y, z, w, h, w)
    item(box, 'light', x, 3.21, z, 0.364, 0.61, 0.364)
    for (const a of [-0.19, 0.19])
      for (const b of [-0.19, 0.19])
        item(box, iron, x + a, 3.21, z + b, 0.044, 0.65, 0.044)
    item(cone, snow, x, 3.76, z, 0.76, 0.34, 0.76)
    item(sphere, brass, x, 3.96, z, 0.13, 0.16, 0.13)
    glow(x, 3.21, z, 3)
    wash(x, z, 6)
  }
  for (const [x, z] of benches) {
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        item(box, iron, x + s * 0.88, 0.27, z + t * 0.25, 0.09, 0.47, 0.09)
    for (const t of [-1, 0, 1])
      item(box, timber, x, 0.52, z + t * 0.233, 2.4, 0.08, 0.21)
    for (const y of [0.73, 0.96])
      item(box, timber, x, y, z + Math.sign(z) * 0.32, 2.4, 0.19, 0.11)
    for (const s of [-1, 1])
      item(
        box,
        iron,
        x + s * 0.88,
        0.79,
        z + Math.sign(z) * 0.36,
        0.075,
        0.59,
        0.074,
      )
    item(sphere, snow, x, 1.08, z + Math.sign(z) * 0.32, 2.52, 0.12, 0.24)
  }
  for (const [x, z, w, d, h, , q] of houses) {
    const a = (q * Math.PI) / 2
    const to = (u: number, l: number) => [
      x + u * Math.cos(a) + l * Math.sin(a),
      z - u * Math.sin(a) + l * Math.cos(a),
    ]
    for (const sign of [-1, 1]) {
      const [X, Z] = to(sign * w * 0.285, d / 2 + 0.75)
      wash(X, Z, 6)
      const [x1, z1] = to(sign * 1.1, d / 2 + 0.69)
      glow(x1, 1.78, z1, 1.7)
      glow(X, 1.6, Z, 4)
    }
    const wire = []
    for (let i = 0; i <= 32; i++) {
      const u = (i / 32 - 0.5) * w,
        [X, Z] = to(u, d / 2 + 0.65)
      const y = h - 0.31 - 0.39 * Math.abs(Math.sin((i * Math.PI) / 16))
      wire.push(new T.Vector3(X, y, Z))
      item(sphere, 'light', X, y, Z, 0.091, 0.091, 0.091)
      glow(X, y, Z, 0.65)
    }
    scene.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(wire),
        new T.LineBasicMaterial({ color: iron }),
      ),
    )
  }
  for (const s of [-1, 1]) {
    for (const z of [-9, -3, 3, 9]) {
      wash(13 * s, z, 6)
      for (const side of [-1, 1]) glow(13.6 * s, 1.61, z + side * 1.6, 1.58)
    }
    for (const z of [-16, 16]) {
      const pts = []
      for (let i = 0; i <= 24; i++) {
        const x = s * (3.61 + (i * 7.94) / 24),
          y = 3.56 - 0.62 * Math.sin((i * pi) / 24),
          Z = z - (Math.sign(z) * i) / 6
        pts.push(new T.Vector3(x, y, Z))
        if (i % 2 === 1) {
          item(sphere, 'light', x, y - 0.06, Z, 0.14, 0.17, 0.14)
          glow(x, y - 0.06, Z, 1.1)
        }
      }
      scene.add(
        new T.Line(
          new T.BufferGeometry().setFromPoints(pts),
          new T.LineBasicMaterial({ color: iron }),
        ),
      )
    }
  }
  for (let row = 0; row < 16; row++) {
    const n = 43 - row * 2
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.3 * row) * 2 * pi) / n,
        r = (4.21 - row * 0.244) * 0.99
      for (const t of [-1, 1]) {
        const u = ((t * r * pi) / n) * 0.72
        glow(
          r * Math.sin(a) + u * Math.cos(a),
          1.74 + row * 0.7 + 0.17 * Math.sin(a * 5 + row),
          r * Math.cos(a) - u * Math.sin(a),
          0.68,
        )
      }
    }
  }
  glow(0, 13.81, 0, 3.6)
  // Wind-shaped drifts along curbs, tree bases and shop fronts
  for (const [x, z, w, d, , , q] of houses) {
    const a = (q * pi) / 2
    for (const side of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const u = side * (1.95 + (j * (w / 2 - 1.86)) / 10),
          f = d / 2 + 0.29 + 0.1 * Math.sin(x + z + j)
        item(
          sphere,
          snow,
          x + u * Math.cos(a) + f * Math.sin(a),
          0.012,
          z - u * Math.sin(a) + f * Math.cos(a),
          1.36,
          0.34 + 0.14 * Math.cos(j * 1.6),
          1.27,
          a,
        )
      }
    }
  }
  for (const p of masses.filter((m) => m.part === 'Fir' && m.x !== 0)) {
    item(pole, timber, p.x, p.h * 0.2, p.z, p.w * 0.105, p.h * 0.4, p.w * 0.105)
    item(sphere, snow, p.x, 0, p.z, p.w * 0.69, 0.48, p.w * 0.73)
  }
  for (const { g, m, items } of batch.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length)
    items.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.castShadow = mesh.receiveShadow = !(m instanceof T.MeshBasicMaterial)
    scene.add(mesh)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(glows, 3))
  g.setAttribute('size', new T.Float32BufferAttribute(sizes, 1))
  const halo = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `attribute float size;
   void main(){vec4 v=modelViewMatrix*vec4(position,1.);v.z+=min(size*.19,.47);gl_Position=projectionMatrix*v;gl_PointSize=clamp(size*760./max(-v.z,.1),1.,280.);}`,
      fragmentShader: `void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,.54,.12,.62*pow(max(1.-2.*r,0.),4.));}`,
    }),
  )
  scene.add(halo)
  return halo
}
const pi = Math.PI
