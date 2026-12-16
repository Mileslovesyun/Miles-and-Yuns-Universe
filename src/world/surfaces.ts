import * as T from 'three'

export async function surfaces() {
  const loader = new T.TextureLoader()
  const maps: Record<string, T.Texture> = {}
  await Promise.all(
    [
      'stone',
      'stone-normal',
      'cobble',
      'cobble-normal',
      'pinewood',
      'lime',
    ].map(async (name) => {
      const t = await loader.loadAsync('/assets/village/' + name + '.jpg')
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.flipY = false
      t.anisotropy = 4
      if (!name.endsWith('normal')) t.colorSpace = T.SRGBColorSpace
      maps[name] = t
    }),
  )
  const shared = new Map<string, T.MeshStandardMaterial>()
  function finish(m: T.MeshStandardMaterial) {
    const key = m.name
    const old = shared.get(key)
    if (old) return old
    shared.set(key, m)
    const name = key.split('.')[0]
    if (['wood', 'oak', 'green'].includes(name)) m.map = maps.pinewood
    if (['stone', 'brick'].includes(name)) {
      m.map = maps.stone
      m.normalMap = maps['stone-normal']
      m.normalScale.set(0.4, -0.4)
    }
    if (['plaster', 'snow', 'roof'].includes(name)) m.map = maps.lime
    if (['glass', 'amber', 'dim', 'light'].includes(name)) {
      m.emissive.set(
        name === 'light' ? '#ffda76' : name === 'dim' ? '#ac4b21' : '#ff8526',
      )
      m.emissiveIntensity =
        name === 'light' ? 2.2 : name === 'dim' ? 0.47 : 0.93
      if (name !== 'light') {
        m.onBeforeCompile = (shader) => {
          shader.vertexShader =
            'varying vec3 local;\n' +
            shader.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\nlocal=(modelMatrix*vec4(position,1.)).xyz;',
            )
          shader.fragmentShader =
            'varying vec3 local;\n' +
            shader.fragmentShader.replace(
              '#include <emissivemap_fragment>',
              `
             float pattern=sin(local.x*2.5+local.z*2.6)*.18+cos(local.y*2.8)*.25;
             totalEmissiveRadiance*=.88+pattern;
             diffuseColor.rgb*=.48+pattern;`,
            )
        }
      }
      m.roughness = 0.29
    }
    if (name === 'gold' || name === 'iron' || name === 'foil') {
      m.metalness = 0.55
      m.roughness = 0.32
    }
    if (name === 'foil') {
      m.emissive.set('#fc8a29')
      m.emissiveIntensity = 0.33
    }
    if (name === 'crimson' || name === 'velvet') {
      m.emissive.set('#9b0715')
      m.emissiveIntensity = 0.4
    }
    m.needsUpdate = true
    return m
  }
  return { finish, maps }
}
