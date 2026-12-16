import * as T from 'three'
import { firGeometry } from './evergreen'
import { lanternRoad } from './lanternRoad'

// Distances north of the square, i.e. -world Z. All dimensions are metres.
export const roadStart = 47,
  bridgeStart = 173,
  terraceStart = 209
const westBend = 105,
  bridgeAxis = 30,
  deck = 20,
  halfSpan = 4
const ease = T.MathUtils.smootherstep
const mix = T.MathUtils.lerp

// Ease into and out of the western viewing shelf and the bridge landing.
// The middle of each climb has constant grade, with 8 m easements.
function climb(t: number, length: number) {
  const ramp = 8
  if (t < ramp) return (t * t) / (2 * ramp * (length - ramp))
  if (t > length - ramp)
    return 1 - (length - t) ** 2 / (2 * ramp * (length - ramp))
  return (t - ramp / 2) / (length - ramp)
}

function roadStation(n: number) {
  const lower = n <= westBend
  const length = lower ? westBend - roadStart : 166 - westBend
  const distance = Math.min(length, n - (lower ? roadStart : westBend))
  const phi = (distance / length) * Math.PI
  // Turn east early so the uphill road clears the direct view from the overlook.
  const a = lower ? phi : phi + 0.28 * Math.sin(phi)
  const x = lower ? -5 * (1 - Math.cos(a)) : -10 + 20 * (1 - Math.cos(a))
  const y = lower
    ? mix(0.015, 10.4, climb(distance, length))
    : mix(10.4, deck, climb(distance, length)) - 0.8 * Math.sin(phi) ** 2
  const tangent =
    (((lower ? -5 : 20) * Math.PI) / length) *
    Math.sin(a) *
    (lower ? 1 : 1 + 0.28 * Math.cos(phi))
  // Samples are east-west. Compensate for the bearing to keep the route broad on turns.
  const turnOut = 2.4 * (1 - ease(Math.abs(n - westBend), 2, 11))
  const width = 4 - (1 - ease(n, 154, bridgeStart)) * ease(n, roadStart, 61)
  return { x, y, halfWidth: width * Math.hypot(1, tangent) + turnOut }
}
const stations = Array.from({ length: bridgeStart - roadStart + 1 }, (_, i) =>
  roadStation(i + roadStart),
)

// The same piecewise-linear profile is used by collision and the rendered surface.
// This keeps the camera at the correct walking height even across the bends.
export function approachSection(z: number) {
  if (-z >= bridgeStart) return { x: bridgeAxis, y: deck, halfWidth: halfSpan }
  const t = Math.max(0, -z - roadStart)
  const i = Math.floor(t),
    a = stations[i],
    b = stations[i + 1]
  return {
    x: mix(a.x, b.x, t - i),
    y: mix(a.y, b.y, t - i),
    halfWidth: mix(a.halfWidth, b.halfWidth, t - i),
  }
}

function ribbon(points: number[], colors: number[], columns: number) {
  const triangles = []
  for (let i = 0; i < points.length / 3 - columns; i++) {
    if ((i + 1) % columns === 0) continue
    triangles.push(i, i + 1, i + columns, i + 1, i + columns + 1, i + columns)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(triangles)
  g.computeVertexNormals()
  return g
}

function mountainside() {
  const points: number[] = [],
    colors: number[] = []
  const trees: T.Vector3[] = []
  const offsets = [
    0, 0.19, 0.54, 1.5, 3, 5.5, 9, 13, 18, 26, 36, 48, 65, 85, 115, 153,
  ]
  const columns = offsets.length * 2
  const colorsForRoad = [new T.Color('#aaa4af'), new T.Color('#77778c')]
  const white = new T.Color('#eff4ff'),
    rock = new T.Color('#737992')
  const { sin, cos, abs } = Math
  // The road and shoulders share vertices. Snowbanks taper away at the
  // village junction, and break into a rock cut below the first arch.
  for (let n = roadStart; n <= terraceStart; n++) {
    const { x, y, halfWidth } = approachSection(-n)
    for (let column = 0; column < columns; column++) {
      const east = column >= offsets.length
      const j = east ? column - offsets.length : offsets.length - 1 - column
      const offset = offsets[j]
      const u = x + (halfWidth + offset) * (east ? 1 : -1)
      const drift =
        0.32 + 0.12 * sin(0.62 * n + 0.5 * u) + 0.1 * cos(0.2 * u + 0.4 * n)
      const localRise =
        1.7 * sin(0.1 * u + 0.21 * n) + 2 * cos(0.17 * u - 0.08 * n)
      const ridge =
        5.4 + 3.6 * sin(0.12 * u + 0.035 * n) + 3.3 * cos(0.09 * n - 0.14 * u)
      const fall = ease(offset, 1, 26)
      const bank =
        drift * ease(offset, 0.18, 1.5) + localRise * ease(offset, 2, 20)
      const shelf = y * (1 - 0.66 * fall) + bank + ridge * ease(offset, 12, 60)
      const ravine = ease(n, bridgeStart, bridgeStart + 8 + 2 * sin(0.45 * u))
      const shore = mix(shelf, 0.17 * ridge + 0.25 * localRise, ravine)
      const height = Math.max(
        0.007,
        shore * (1 - ease(offset, 110, 153)) * ease(n, roadStart, 60),
      )
      const h = n <= bridgeStart && j <= 1 ? y : height
      points.push(u, h, -n)
      const cliff = ease(ravine, 0, 0.35) * (1 - ease(ravine, 0.7, 1))
      const shade = white.clone().lerp(rock, cliff * 0.83 + 0.22 * fall)
      colors.push(
        ...(j <= 1 && n <= bridgeStart ? colorsForRoad[j] : shade).toArray(),
      )
      // Place roots on exact terrain vertices. Keep the main sightlines from
      // both the Old Town and the western overlook free of tall trees.
      if (
        n > 53 &&
        n < bridgeStart - 2 &&
        j >= 4 &&
        j <= 11 &&
        abs(u - (n - 25) * 0.156) > 5 + 0.08 * (n - 25) &&
        (n < 98 ||
          abs(u - (-10 + (n - westBend) * 0.32)) > 7 + 0.14 * (n - westBend)) &&
        sin(n * 35.32 + j * 16.81 + (east ? 7 : 0)) > 0.74 &&
        trees.every((p) => Math.hypot(p.x - u, p.z + n) > 4.2)
      ) {
        trees.push(new T.Vector3(u, h, -n))
      }
    }
  }
  const geometry = ribbon(points, colors, columns)
  // Separate the centre strip from the banks without duplicating vertices.
  const triangles = geometry.index!.array
  const terrain: number[] = [],
    road: number[] = []
  for (let i = 0; i < triangles.length; i += 6) {
    const t = triangles[i]
    const isRoad =
      t % columns === offsets.length - 1 &&
      Math.floor(t / columns) < bridgeStart - roadStart
    ;(isRoad ? road : terrain).push(...triangles.slice(i, i + 6))
  }
  geometry.setIndex(terrain.concat(road))
  geometry.addGroup(0, terrain.length, 0)
  geometry.addGroup(terrain.length, road.length, 1)
  const uv: number[] = []
  for (let i = 0; i < points.length; i += 3)
    uv.push(points[i] / 2, -points[i + 2] / 2)
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const mesh = new T.Mesh(geometry, [
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 }),
    new T.MeshStandardMaterial({ color: 0xb1aeba, roughness: 0.82 }),
  ])
  mesh.name = 'Pass and ravine'
  mesh.receiveShadow = true
  return { mesh, trees }
}

function forest(roots: T.Vector3[]) {
  const mesh = new T.InstancedMesh(
    firGeometry(false),
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
    roots.length,
  )
  const trunks = new T.InstancedMesh(
    new T.CylinderGeometry(0.014, 0.042, 0.55, 7).translate(0, 0.18, 0),
    new T.MeshStandardMaterial({ color: 0x543931 }),
    roots.length,
  )
  const pose = new T.Object3D()
  roots.forEach((p, i) => {
    pose.position.copy(p)
    pose.rotation.y = 2.4 * i
    const height = 5.4 + 5.2 * Math.sin(51.37 * i) ** 2
    pose.scale.set(height * 0.48, height, height * 0.48)
    pose.position.y -= 0.12
    pose.updateMatrix()
    mesh.setMatrixAt(i, pose.matrix)
    trunks.setMatrixAt(i, pose.matrix)
  })
  mesh.add(trunks)
  mesh.name = 'Approach pines'
  return mesh
}

function viaduct() {
  // The extruded longitudinal section provides actual open spans. The
  // mirrored abutments and intermediate piers run down into the valley.
  const length = terraceStart - bridgeStart
  const profile = new T.Shape()
  profile.moveTo(0, deck - 0.5)
  profile.lineTo(0, -0.5)
  for (let i = 0; i < 3; i++) {
    const arch = 6 + 12 * i
    profile.lineTo(arch - 4.75, -0.5)
    profile.lineTo(arch - 4.75, 12)
    profile.absarc(arch, 12, 4.75, Math.PI, 0, true)
    profile.lineTo(arch + 4.75, -0.5)
  }
  profile.lineTo(length, -0.5)
  profile.lineTo(length, deck - 0.5)
  profile.closePath()
  const span = new T.ExtrudeGeometry(profile, {
    depth: 7.6,
    curveSegments: 10,
    bevelEnabled: false,
  })
    .rotateY(Math.PI / 2)
    .translate(bridgeAxis - 3.8, 0, -bridgeStart)
  const bridge = new T.Group()
  bridge.name = 'Three arch bridge'
  const stone = new T.MeshStandardMaterial({ color: '#afa69f' })
  const edge = new T.MeshStandardMaterial({ color: '#d5ced1' })
  const path = new T.MeshStandardMaterial({ color: '#aaa4af' })
  const midZ = -(bridgeStart + terraceStart) / 2
  bridge.add(new T.Mesh(span, stone))
  const slab = new T.Mesh(new T.BoxGeometry(2 * halfSpan, 0.5, length), path)
  slab.position.set(bridgeAxis, deck - 0.25, midZ)
  bridge.add(slab)
  for (const sign of [-1, 1]) {
    const wall = new T.Mesh(new T.BoxGeometry(0.4, 1.04, length), edge)
    wall.position.set(bridgeAxis + sign * (halfSpan - 0.2), deck + 0.52, midZ)
    bridge.add(wall)
  }
  bridge.children.forEach((o) => {
    o.castShadow = o.receiveShadow = true
  })
  return bridge
}

export function addApproach(scene: T.Scene, maps?: Record<string, T.Texture>) {
  const { mesh, trees } = mountainside()
  const bridge = viaduct()
  if (maps) {
    for (const [piece, i] of bridge.children.entries()) {
      const m = i as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
      const { position: p, normal: n } = m.geometry.attributes
      const uv = m.geometry.attributes.uv
      for (let j = 0; j < p.count; j++) {
        const side = Math.abs(n.getX(j)) > 0.75,
          horizontal = Math.abs(n.getY(j)) > 0.75
        uv.setXY(
          j,
          (side ? p.getZ(j) : p.getX(j)) / 2,
          (horizontal ? -p.getZ(j) : p.getY(j)) / 2,
        )
      }
      m.material.map = piece === 1 ? maps.cobble : maps.stone
    }
    mesh.material[1].map = maps.cobble
    mesh.material[1].normalMap = maps['cobble-normal']
    mesh.material[1].normalScale.set(0.27, 0.27)
  }
  scene.add(mesh, forest(trees), bridge, lanternRoad(approachSection))
}
