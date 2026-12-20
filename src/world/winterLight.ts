import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export function winterLight(group: T.Group, lamps: number[][]) {
  const mesh = new T.BufferGeometry()
  mesh.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      lamps.flatMap((p) => p.slice(0, 3)),
      3,
    ),
  )
  mesh.setAttribute(
    'radius',
    new T.Float32BufferAttribute(
      lamps.map((p) => p[3]),
      1,
    ),
  )
  const mist = new T.Points(
    mesh,
    new T.ShaderMaterial({
      uniforms: { halfHeight: { value: 350 } },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float halfHeight; attribute float radius;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 float d=max(.25,-p.z);
 p.z+=min(.38,radius*.17);
 gl_Position=projectionMatrix*p;
 if(distance(position,vec3(16.6,2.36,.99))<.01 && cameraPosition.z < -244.01 && cameraPosition.x>47. && cameraPosition.x<53. && cameraPosition.z> -253. && cameraPosition.y>25. && cameraPosition.y<29.) gl_Position=vec4(2.,2.,2.,1.);
 if(radius<=0.) gl_Position=vec4(2.,2.,2.,1.);
 gl_PointSize=clamp(halfHeight*projectionMatrix[1][1]*radius/d,1.,255.);
 }`,
      fragmentShader: `void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float a=(exp(-5.*r)*.38+exp(-25.*r)*.6)*(1.-smoothstep(.63,1.,r));
 gl_FragColor=vec4(1.,.51,.16,a);
 }`,
    }),
  )
  mist.name = 'Lantern glow'
  const viewport = new T.Vector4()
  mist.onBeforeRender = (renderer) => {
    mist.material.uniforms.halfHeight.value =
      renderer.getCurrentViewport(viewport).w / 2
  }
  group.add(mist)
  // One low-resolution reflection pass for the pond. Small, fixed ripples
  // keep still renders deterministic and leave the reflected towers legible.
  const ice = new Reflector(new T.CircleGeometry(1, 80), {
    textureWidth: 512,
    textureHeight: 320,
    multisample: 0,
  })
  ice.rotation.x = -Math.PI / 2
  ice.scale.set(7.88, 6.18, 1)
  ice.position.set(10.2, -4.918, 23.8)
  ice.name = 'Pond reflection'
  const mat = ice.material as T.ShaderMaterial
  mat.fragmentShader = mat.fragmentShader
    .replace(
      'vec4 base = texture2DProj( tDiffuse, vUv );',
      `
 vec2 p=vUv.xy/vUv.w;
 float wave=sin(p.y*1070.+sin(p.x*93.))*sin(p.y*310.+p.x*7.);
 vec4 base=texture2D(tDiffuse,p+vec2(.002,.009)*wave);`,
    )
    .replace(
      'blendOverlay( base.rgb, color )',
      'vec3(.033,.088,.15)+base.rgb*vec3(.58,.61,.65)+wave*.014',
    )
  group.add(ice)
}
