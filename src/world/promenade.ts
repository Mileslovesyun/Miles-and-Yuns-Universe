import * as T from 'three'
import { benches, lamps } from './layout'

// Paint a world-space frost mask once. Keep the two walking arcs clear.
export function winterPaving() {
  const c = document.createElement('canvas')
  c.width = c.height = 2048
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, 2048, 2048)
  g.translate(1024, 1024)
  g.scale(2048 / 96, 2048 / 96)
  let seed = 124
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function patch(x: number, z: number, r: number, strength: number) {
    const p = g.createRadialGradient(x, z, 0, x, z, r)
    p.addColorStop(0, 'rgba(255,255,255,' + strength + ')')
    p.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = p
    g.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (let i = 0; i < 1850; i++) {
    const s = i % 2 ? 1 : -1,
      v = random() * 42 - 21
    const x = s * (20.9 - random() * 0.92)
    if (Math.abs(v) > 4.2) patch(v, x, random() * 1.65, 0.38)
    patch(x, v, random() * 1.5, 0.44)
    patch(
      s * (4 - random() * 0.52),
      (i % 4 < 2 ? 1 : -1) * (21 + random() * 26),
      random() * 1.18,
      0.6,
    )
  }
  for (const [x, z] of [...lamps, ...benches, [-6, 13], [6, -13]]) {
    patch(x, z, 1.6, 0.85)
    for (let i = 0; i < 23; i++)
      patch(x + random() * 2 - 1, z + random() - 0.5, random() * 0.7, 0.6)
  }
  for (let i = 0; i < 430; i++) {
    const a = random() * Math.PI * 2,
      r = 4.32 + random() * 0.54
    patch(Math.cos(a) * r, Math.sin(a) * r, 0.25 + random() * 0.72, 0.64)
    const z = random() * 24 - 12
    if (Math.abs(z % 6) > 1)
      patch((i % 2 ? 1 : -1) * (13.48 + random() * 3), z, 0.86, 0.6)
  }
  // Scuffs from visitors walking in from the edge of the market.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 40; j++) {
      const x = s * (3.36 + 0.31 * Math.sin(j * 0.28) + (j % 2 ? 0.12 : -0.12)),
        z = 22 + j * 0.51
      g.save()
      g.translate(x, z)
      g.rotate(j % 2 ? 0.18 : -0.19)
      g.fillStyle = '#181818'
      g.beginPath()
      g.ellipse(0, 0, 0.066, 0.146, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
  }
  const tex = new T.CanvasTexture(c)
  tex.flipY = false
  return (mat: T.MeshStandardMaterial) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.powder = { value: tex }
      shader.vertexShader =
        'varying vec2 town;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntown=(modelMatrix*vec4(position,1.)).xz;',
        )
      shader.fragmentShader =
        'uniform sampler2D powder;varying vec2 town;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
    #include <map_fragment>
    float dist=length(town);
    float arc=atan(town.y,town.x);
    float fleck=texture2D(map,vMapUv*0.27).r;
    // Two contrasting stone borders with lozenge centres.
    float edge=abs(dist-5.54);
    float pattern=abs(fract(arc*11.45916)-.5)*.77+edge;
    if(edge<.35||abs(dist-11.06)<.15)diffuseColor.rgb*=vec3(.58,.48,.46);
    if((edge<.315&&edge>.258)||pattern<.183||abs(dist-11.06)<.073)
      diffuseColor.rgb=vec3(.69,.49,.27)*(.34+fleck*.76);
    float f=texture2D(powder,town/96.+.5).r;
    float frost=smoothstep(.21,.78,f+fleck*.32-.16);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.78,.93)*(.82+fleck*.24),frost);
    `,
        )
    }
  }
}

export function stallSigns(scene: T.Scene) {
  const brands = [
    'Crust & Crumb',
    'Gift Wrap',
    'Hot Cocoa',
    'Little Firs',
    'Spice Biscuits',
    'Toy Trains',
    'Candlelight',
    'Berry Jam',
  ]
  brands.forEach((name, i) => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 112
    const g = c.getContext('2d')!
    g.fillStyle = i % 2 ? '#6d1c2f' : '#10332f'
    g.fillRect(0, 0, 512, 112)
    g.strokeStyle = '#dfa351'
    g.lineWidth = 4
    g.strokeRect(4, 4, 504, 104)
    g.lineWidth = 1
    g.strokeRect(11, 11, 490, 90)
    g.textAlign = 'center'
    g.fillStyle = '#fff0bf'
    g.font = 'bold 56px Georgia,serif'
    g.fillText(name, 256, 74, 393)
    for (const x of [35, 477]) {
      g.save()
      g.translate(x, 56)
      g.rotate(Math.PI / 4)
      g.fillRect(-7, -7, 14, 14)
      g.restore()
    }
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const board = new T.Mesh(
      new T.PlaneGeometry(2.01, 0.44),
      new T.MeshBasicMaterial({ map }),
    )
    const s = i < 4 ? 1 : -1
    board.position.set(s * 12.98, 2.085, -9 + 6 * (i % 4))
    board.rotation.y = (-s * Math.PI) / 2
    scene.add(board)
  })
}
