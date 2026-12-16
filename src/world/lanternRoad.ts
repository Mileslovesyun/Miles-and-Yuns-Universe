import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

type Section = (z: number) => { x: number; y: number; halfWidth: number }

// Roadside fittings are outside the same section used by the walking controller.
export function lanternRoad(section: Section) {
  const group = new T.Group()
  group.name = 'Lantern road'
  const parts: T.BufferGeometry[] = [],
    panes: T.BufferGeometry[] = [],
    lights: number[] = []
  function put(geo: T.BufferGeometry, color: number) {
    const g = geo.index ? geo.toNonIndexed() : geo
    const count = g.attributes.position.count,
      data = new Float32Array(count * 3),
      c = new T.Color(color)
    for (let i = 0; i < count; i++) c.toArray(data, i * 3)
    g.setAttribute('color', new T.BufferAttribute(data, 3))
    parts.push(g)
  }
  const iron = 0x252438,
    gold = 0xe4aa4e,
    snow = 0xe7efff
  for (const s of [-1, 1]) {
    for (let n = 49; n <= 169; n += 2) {
      const { x, y, halfWidth: w } = section(-n)
      const edge = (v: number) => {
        const b = section(-v)
        return b.x + s * b.halfWidth
      }
      const width = 0.48 + 0.18 * Math.sin(n * 7 + s)
      const drift = new T.IcosahedronGeometry(1, 1).scale(
        width,
        0.32 + 0.12 * Math.cos(n),
        1.21 + 0.32 * Math.sin(n * 2),
      )
      const p = drift.attributes.position
      for (let i = 0; i < p.count; i++) {
        const v = n - p.getZ(i)
        p.setXYZ(
          i,
          edge(v) + s * (width + 0.19) + p.getX(i),
          section(-v).y + 0.12 + p.getY(i),
          -v,
        )
      }
      drift.computeVertexNormals()
      put(drift, snow)
      if (n % 8 === 1 && !(n === 121 && s === -1)) {
        const u = x + s * (w + 0.34)
        const post = (
          height: number,
          r: number,
          rt: number,
          h: number,
          c: number,
        ) =>
          put(
            new T.CylinderGeometry(rt, r, h, 8).translate(u, y + height, -n),
            c,
          )
        post(0.26, 0.21, 0.15, 0.82, iron)
        post(1.12, 0.071, 0.055, 1.29, iron)
        for (const level of [0.61, 1.49, 1.69, 2.19])
          post(level, 0.111, 0.111, 0.065, gold)
        post(1.72, 0.13, 0.235, 0.13, iron)
        panes.push(
          new T.CylinderGeometry(0.224, 0.168, 0.4, 6)
            .translate(u, y + 1.97, -n)
            .toNonIndexed(),
        )
        post(2.18, 0.294, 0.265, 0.065, iron)
        post(2.29, 0.269, 0.049, 0.19, snow)
        post(2.42, 0.062, 0.02, 0.12, gold)
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3
          put(
            new T.CylinderGeometry(0.014, 0.014, 0.43, 5)
              .rotateZ(-0.14)
              .translate(0.198, 0, 0)
              .rotateY(a - Math.PI / 2)
              .translate(u, y + 1.97, -n),
            iron,
          )
        }
        lights.push(u, y + 1.97, -n)
      }
    }
    // Snow-edged timber fences frame the view across the bend.
    for (let n = 95; n <= 116; n++) {
      const { x, y, halfWidth: w } = section(-n)
      const p = new T.Vector3(x + s * (w + 0.59), y, -n)
      if (n % 2 === 0 || n === 95) {
        put(
          new T.BoxGeometry(0.16, 1.39, 0.16).translate(p.x, y + 0.44, -n),
          0x734230,
        )
        put(
          new T.SphereGeometry(0.165, 7, 5)
            .scale(1, 0.65, 1)
            .translate(p.x, y + 1.14, -n),
          snow,
        )
      }
      if (n === 116) break
      const b = section(-n - 1)
      const d = new T.Vector3(b.x + s * (b.halfWidth + 0.59), b.y, -n - 1).sub(
        p,
      )
      const mid = p.clone().addScaledVector(d, 0.5)
      for (const level of [0.46, 0.91, 1.005]) {
        const bar = new T.BoxGeometry(
          0.135,
          level > 1 ? 0.066 : 0.136,
          d.length() + 0.018,
        )
        bar.applyQuaternion(
          new T.Quaternion().setFromUnitVectors(
            new T.Vector3(0, 0, 1),
            d.clone().normalize(),
          ),
        )
        put(
          bar.translate(mid.x, mid.y + level, mid.z),
          level > 1 ? snow : 0x834732,
        )
      }
    }
  }
  const solid = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true }),
  )
  solid.receiveShadow = true
  group.add(
    solid,
    new T.Mesh(
      mergeGeometries(panes),
      new T.MeshBasicMaterial({ color: 0xffdf94 }),
    ),
  )
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(lights, 3))
  group.add(
    new T.Points(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.z+=.27;
 gl_PointSize=clamp(760./max(1.,-p.z),2.,190.);
 gl_Position=projectionMatrix*p;}`,
        fragmentShader: `void main(){float d=length(gl_PointCoord-.5);
 gl_FragColor=vec4(1.,.48,.07,.67*exp(-9.*d)*(1.-smoothstep(.34,.5,d)));}`,
      }),
    ),
  )
  // Additive light halos have no opaque surface for picking or occlusion.
  group.children.at(-1)!.raycast = () => {}
  return group
}
