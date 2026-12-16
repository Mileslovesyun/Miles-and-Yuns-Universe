import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// A hand-built snowman by the west bench. All opaque pieces share one draw.
export function snowman(scene: T.Scene) {
  const parts: T.BufferGeometry[] = []
  const white = 0xfffcf4,
    coal = 0x211925,
    red = 0xcc1831,
    wood = 0x592816,
    honey = 0xffbc37
  function add(
    geo: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    angle = 0,
  ) {
    const rgb = new T.Color(color)
    const values = []
    for (let j = 0; j < geo.attributes.position.count; j++)
      values.push(rgb.r, rgb.g, rgb.b)
    geo.setAttribute('color', new T.Float32BufferAttribute(values, 3))
    geo.rotateZ(angle)
    geo.translate(x, y, z)
    parts.push(geo)
  }
  function ball(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    add(
      new T.SphereGeometry(1, w > 0.2 ? 24 : 10, w > 0.2 ? 16 : 7).scale(
        w,
        h,
        d,
      ),
      c,
      x,
      y,
      z,
    )
  }
  function branch(
    x: number,
    y: number,
    u: number,
    v: number,
    diameter: number,
  ) {
    add(
      new T.CylinderGeometry(
        diameter * 0.64,
        diameter,
        Math.hypot(x - u, y - v),
        8,
      ),
      wood,
      (x + u) / 2,
      (y + v) / 2,
      0,
      Math.atan2(x - u, v - y),
    )
  }
  ball(white, 0, 0.085, 0, 0.97, 0.134, 0.85)
  ball(white, 0, 0.52, 0, 0.56, 0.52, 0.545)
  ball(white, 0, 1.136, 0, 0.421, 0.417, 0.417)
  ball(white, 0, 1.707, 0, 0.337, 0.321, 0.329)
  for (const s of [-1, 1]) {
    ball(coal, s * 0.118, 1.775, 0.304, 0.034)
    ball(white, s * 0.118 - 0.008, 1.788, 0.334, 0.007)
    ball(0xff9575, s * 0.175, 1.667, 0.277, 0.052, 0.029, 0.014)
    const y = s === 1 ? 1.69 : 1.42
    branch(s * 0.29, 1.19, s * 0.716, 1.37, 0.043)
    branch(s * 0.7, 1.36, s * 0.887, y, 0.034)
    branch(s * 0.769, 1.39 + (y - 1.37) * 0.34, s * 0.97, y - 0.135, 0.022)
    branch(s * 0.715, 1.37, s * 0.726, 1.57, 0.021)
  }
  for (let j = -2; j <= 2; j++)
    ball(coal, j * 0.054, 1.558 + j * j * 0.014, 0.297, 0.016)
  add(
    new T.ConeGeometry(0.059, 0.247, 13).rotateX(1.57).rotateY(0.27),
    0xff6812,
    0.029,
    1.69,
    0.425,
  )
  for (const y of [0.92, 1.112, 1.283])
    ball(coal, 0, y, Math.sqrt(0.42 ** 2 - (y - 1.136) ** 2), 0.042)
  // Knitted scarf, two knitted stripes and individual fringes.
  add(
    new T.TorusGeometry(0.297, 0.079, 10, 32).rotateX(Math.PI / 2),
    red,
    0,
    1.461,
    0,
    -0.075,
  )
  for (let j = 0; j < 17; j++) {
    const y = 1.447 - j * 0.032
    ball(
      [10, 12, 13].includes(j) ? honey : red,
      -0.161 - 0.068 * Math.sin(j / 7),
      y,
      0.372 + 0.017 * Math.sin(j / 5),
      0.096,
      0.035,
      0.044,
    )
  }
  for (let i = 0; i < 7; i++)
    add(
      new T.CylinderGeometry(0.009, 0.008, 0.137, 6),
      red,
      -0.286 + i * 0.024,
      0.879,
      0.368,
      0.095,
    )
  add(new T.CylinderGeometry(0.401, 0.411, 0.057, 32), coal, 0, 1.967, 0, -0.09)
  add(
    new T.CylinderGeometry(0.265, 0.235, 0.352, 28),
    coal,
    0.016,
    2.145,
    0,
    -0.09,
  )
  add(
    new T.CylinderGeometry(0.251, 0.244, 0.096, 28),
    red,
    0.009,
    2.05,
    0,
    -0.09,
  )
  ball(white, 0.03, 2.319, 0, 0.273, 0.052, 0.272)
  for (let j = 0; j < 3; j++)
    ball(red, 0.131 + j * 0.039, 2.068 + 0.04 * (j % 2), 0.208, 0.036)
  add(
    new T.SphereGeometry(1, 10, 7).scale(0.068, 0.111, 0.022),
    0x216141,
    0.199,
    2.141,
    0.193,
    -0.6,
  )
  const model = new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }),
  )
  model.position.set(-6, 0, 13)
  model.rotation.y = 0.42
  model.castShadow = model.receiveShadow = true
  scene.add(model)
}
