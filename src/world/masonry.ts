import * as T from 'three'

// Metre projections. Split shared vertices to keep each triangle on a single
// cylindrical branch, and keep roof courses horizontal on both pitches.
export function unwrap(source: T.BufferGeometry, name: string) {
  const g = source.index ? source.toNonIndexed() : source
  const p = g.attributes.position,
    n = g.attributes.normal
  const uv = new T.BufferAttribute(new Float32Array(p.count * 2), 2)
  const west = ['Spire', 'West_round_tower'].includes(name)
  const curved = west || name === 'Rotunda'
  const pitch = name.endsWith('slate')
  const scale = pitch || name === 'Spire' ? 3 : 4
  for (let i = 0; i < p.count; i += 3) {
    const x = n.getX(i),
      z = n.getZ(i),
      y = n.getY(i)
    const side = Math.abs(x) > Math.abs(z)
    const flat = Math.abs(y) > 0.995
    let seam = 0
    for (let j = i; j < i + 3; j++) {
      const a = p.getX(j),
        b = p.getY(j),
        c = p.getZ(j)
      let u = side ? -c * Math.sign(x) : a * Math.sign(z),
        v = b
      if (flat) {
        u = a
        v = -c
      } else if (curved) {
        let angle = Math.atan2(
          a - (west ? -9.65 : 10.3),
          c - (west ? 4.6 : 4.4),
        )
        if (j === i) seam = angle
        angle -= 2 * Math.PI * Math.round((angle - seam) / (2 * Math.PI))
        u = (angle * (west ? 4 : 5) * scale) / (2 * Math.PI)
      } else if (pitch) {
        v =
          b * Math.hypot(x, z) -
          y * (side ? a * Math.sign(x) : c * Math.sign(z))
      }
      uv.setXY(j, u / scale, v / scale)
    }
  }
  g.setAttribute('uv', uv)
  return g
}

export function checker() {
  const pixels = new Uint8Array([
    205, 187, 140, 255, 130, 138, 160, 255, 130, 138, 160, 255, 205, 187, 140,
    255,
  ])
  const tex = new T.DataTexture(pixels, 2, 2)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(4, 4)
  tex.needsUpdate = true
  return tex
}

export async function finishCastle(model: T.Group) {
  const loader = new T.TextureLoader()
  const sets = new Map<string, T.Texture[]>()
  await Promise.all(
    ['ashlar', 'granite', 'slate'].map(async (key) => {
      const pair = await Promise.all(
        ['albedo', 'normal'].map(async (kind) => {
          const tex = await loader.loadAsync(
            '/assets/castle/maps/' + key + '_' + kind + '.png',
          )
          tex.wrapS = tex.wrapT = T.RepeatWrapping
          tex.anisotropy = 4
          tex.colorSpace = kind === 'albedo' ? T.SRGBColorSpace : T.NoColorSpace
          return tex
        }),
      )
      sets.set(key, pair)
    }),
  )
  const wood = await loader.loadAsync('/assets/village/pinewood.jpg')
  wood.colorSpace = T.SRGBColorSpace
  wood.wrapS = wood.wrapT = T.RepeatWrapping
  model.traverse((o) => {
    if (!(o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial))
      return
    const m = o.material
    const key = m.name
    const stone = ['Light stone', 'Tower stone', 'Limestone'].includes(key)
    const slate = key === 'Slate blue'
    const base = ['Retaining stone', 'Plinth', 'Approach', 'Rock'].includes(key)
    if (stone || slate || base) {
      const [a, n] = sets.get(stone ? 'ashlar' : slate ? 'slate' : 'granite')!
      m.map = a
      m.normalMap = n
      m.metalness = 0
      m.color.set(slate ? 0xe9f0ff : key === 'Rock' ? 0x88899c : 0xffffff)
      m.normalScale.setScalar(slate ? 0.58 : base ? 0.47 : 0.22)
      m.roughness = slate ? 0.55 : 0.85
      if (stone) {
        // Lime wash softens the joints in the dressed stone.
        m.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <map_fragment>',
            `#include <map_fragment>
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.83,.72),.51);`,
          )
        }
      }
    }
    if (key === 'Door mass' || m.color.getHex() === 0x532f29) {
      m.map = wood
      m.color.set(0x693d29)
      m.roughness = 0.6
    }
    if (key === 'Iron' || m.color.getHex() === 0x302838) {
      m.metalness = 0.56
      m.roughness = 0.42
    }
    if (m.color.getHex() === 0xdca454) {
      m.metalness = 0.52
      m.roughness = 0.31
    }
    if (key === 'Snow' || m.color.getHex() === 0xf4faff) {
      m.roughness = 0.96
    }
    if (m.color.getHex() === 0xade4ff) {
      m.emissive.set(0x6bb3ff)
      m.emissiveIntensity = 0.36
      m.roughness = 0.17
    }
  })
}
