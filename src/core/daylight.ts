import * as T from 'three'

// Art direction keys. Evening retains the two existing shadow rigs.
const keys = [
  // hour, daylight, sunset, night, key multiplier, fill multiplier, haze, east, elevation, south
  [0, 0, 0, 1, .45, .48, .78, 26, 48, -19],
  [5, 0, 0, 1, .45, .48, .78, -24, 36, -26],
  [7, .2, .8, 0, .86, .89, 1.2, 46, 22, 18],
  [12, 1, 0, 0, 1.65, 1.53, .72, 13, 56, 18],
  [17, 0, 1, 0, 1.2, 1, 1.1, -46, 21, 18],
  [18, 0, 0, 0, 1, 1, 1, -32, 42, 15],
  [23, 0, 0, 1, .45, .48, .78, 31, 42, -17],
  [24, 0, 0, 1, .45, .48, .78, 26, 48, -19],
]
export function daylight(hour: number) {
  const h = ((hour % 24) + 24) % 24
  const i = keys.findIndex(k => k[0] > h)
  const a = keys[i-1], b = keys[i]
  const t = T.MathUtils.smoothstep(h, a[0], b[0])
  const [,day, sunset, night, key, fill, haze, x,y,z] =
    a.map((v,j) => T.MathUtils.lerp(v,b[j],t))
  const evening = Math.max(0, 1-day-sunset-night)
  const mix = (base:number, noon:number, gold:number, blue:number) =>
    new T.Color(base).multiplyScalar(evening)
      .add(new T.Color(noon).multiplyScalar(day))
      .add(new T.Color(gold).multiplyScalar(sunset))
      .add(new T.Color(blue).multiplyScalar(night))
  return {
    h, day, sunset, night, key, fill, haze,
    weights: new T.Vector3(day,sunset,night),
    sun: new T.Vector3(x,y,z),
    castle: new T.Vector3(x-2*evening,y-9*evening,z+25*evening),
    direct: mix(0xffddcf,0xfff5eb,0xffa663,0x9bbcff),
    sky: mix(0xb9caff,0xe7f6ff,0xffd5bd,0x809fee),
    ground: mix(0xcda6ca,0xd0e0ff,0xc5939b,0x896d9e),
    valley: mix(0x63729e,0xb0d1ef,0xc68083,0x202f59),
    mountain: mix(0x98a8ca,0xd3e3ff,0xffb497,0x354877),
  }
}

export const circuits = {value:new T.Vector3(1,1,1)}

// Applied only to enclosed study meshes. Local irradiance is independent
// of outdoor light and fog, including when looking in through an open door.
export function lightRooms(root:T.Object3D, weights:T.IUniform<T.Vector3>) {
  root.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return
    const mat = mesh.material
    if (!(mat instanceof T.MeshStandardMaterial)) return
    mat.fog = false
    const roundel = mat.name === 'Interior • polishedStone'
    const candle = mat.name === 'Interior • candle'
    mat.customProgramCacheKey = () => candle ? 'candle' : roundel ? 'hall-roundel' : 'room-fill'
    mat.onBeforeCompile = shader => {
      // A solid stone roundel interrupts the tile grid under the hall inlay.
      if (roundel) {
        shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
          #include <map_fragment>
          float radius = distance(localPoint.xz, vec2(-5.19, 2.22));
          if (radius < 1.63) {
            float vein = sin(14.0 * localPoint.x + 6.0 * localPoint.z
              + 1.6 * sin(5.0 * localPoint.z));
            diffuseColor.rgb = vec3(.72,.63,.495) * (1.0 - .035 * vein);
          }`).replace('#include <normal_fragment_maps>', `
            vec3 unperturbed = normal;
            #include <normal_fragment_maps>
            if (radius < 1.63) normal = unperturbed;`)
      }
      shader.uniforms.winter = weights
      shader.uniforms.circuits = circuits
      shader.vertexShader = 'varying vec3 localPoint;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nlocalPoint = position;')
      shader.fragmentShader = `varying vec3 localPoint;
      uniform vec3 winter, circuits;
      float pool(vec3 offset, vec3 scale) {
        vec3 r=offset/scale;
        return max(0.,1.-dot(r,r));
      }
      ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 p=localPoint;
        vec3 n=inverseTransformDirection(normal,viewMatrix);
        float daylightFill=.32+.49*winter.x-.15*winter.z;
        float enabled=p.y<4.1?circuits.x:(p.y<7.27?circuits.y:circuits.z);
        float lamps=(.8-.50*winter.x+.22*winter.z)*enabled;
        float warmth=.16;
        // Hall chandelier, living hearth, gallery and kitchen
        warmth+=.74*pool(p-vec3(-5.,2.2,2.4),vec3(4.,3.4,4.8));
        warmth+=.65*pool(p-vec3(0.,2.35,3.4),vec3(3.1,3.1,3.5));
        warmth+=.70*pool(p-vec3(5.7,2.4,2.),vec3(4.,3.4,4.));
        warmth+=.83*pool(p-vec3(13.55,2.,-2.4),vec3(4.,3.,4.));
        warmth+=.91*pool(p-vec3(5.7,.8,-6.5),vec3(3.,2.6,3.));
        // Private chamber, memory rooms, reading desk and attic
        warmth+=.52*pool(p-vec3(0.,5.6,2.25),vec3(3.8,2.8,4.));
        warmth+=.48*pool(p-vec3(1.2,6.,-8.),vec3(3.5,2.5,5.));
        warmth+=1.34*pool(p-vec3(1.,8.7,-7.1),vec3(3.2,2.6,2.65));
        warmth+=.84*pool(p-vec3(13.,8.8,-3.),vec3(3.,2.5,3.));
        warmth+=.64*pool(p-vec3(13.,5.75,-2.),vec3(3.6,2.45,4.));
        warmth+=.78*pool(p-vec3(0.,5.85,4.7),vec3(3.8,2.25,3.4));
        warmth+=.40*pool(p-vec3(.8,14.,-6.),vec3(3.,3.,5.));
        warmth+=.52*pool(p-vec3(-2.,5.,-2.),vec3(4.,8.,3.));
        float relief=.82+dot(n,vec3(.11,.20,-.09));
        vec3 indirect=vec3(.79,.87,1.)*daylightFill;
        vec3 artificial=vec3(1.,.63,.34)*warmth*lamps;
        // Project light only into the rooms in front of the two fireboxes.
        vec3 fire=p.z>0.?vec3(p.x,p.y-.67,6.86-p.z):vec3(p.x-6.63,p.y-.67,p.z+8.36);
        float hearth=pool(fire,vec3(2.4,2.35,3.35))*step(-.08,fire.z);
        artificial+=vec3(1.,.335,.082)*hearth*hearth*(1.15+lamps);
        float moon=pool(p-vec3(10.3,16.,4.4),vec3(3.1,2.2,3.1));
        indirect+=vec3(.25,.45,.94)*moon*winter.z*(.65+.35*n.y);
        indirect+=vec3(.28,.095,.012)*winter.y*max(0.,-n.x);
        vec3 viewDir=normalize(vViewPosition);
        vec3 reflected=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
        float gloss=1.-roughnessFactor;
        float highlight=pow(max(dot(reflected,normalize(vec3(.42,.77,.48))),0.),
          mix(4.,90.,gloss*gloss));
        float rim=pow(1.-clamp(dot(normal,viewDir),0.,1.),4.);
        vec3 pigment=diffuseColor.rgb;
        vec3 f0=mix(vec3(.04),pigment,metalnessFactor);
        vec3 roomLight=(indirect+artificial)*relief;
        vec3 sheen=f0*(.12+highlight*3.2+rim*.65)*gloss;
        outgoingLight=pigment*roomLight*(1.-.34*metalnessFactor)
          +sheen*(indirect+artificial+vec3(.56,.43,.28)*lamps);
        // Luminous electric insert behind the real logs and grate.
        if(abs(fire.x)<.805 && abs(fire.z)<.007 && p.y>.17 && p.y<1.28){
          float f=fire.x;
          float height=.73+.13*sin(f*22.)+.09*cos(f*35.)+.045*sin(f*54.);
          float flame=1.-smoothstep(height-.28,height+.05,p.y);
          float body=flame*(1.-smoothstep(.46,.79,abs(f)));
          outgoingLight+=vec3(2.8,.37,.026)*body+vec3(1.8,1.2,.17)*body*body;
        }
        ${candle ? 'outgoingLight = vec3(4.,2.1,.6)*lamps+vec3(.042,.021,.008);' : ''}
        #include <opaque_fragment>`)
    }
  })
}

// Conservative local envelopes, including the wider attic shoulders.
export function sheltered(x:number, y:number, z:number) {
  return y >= 0 && (
    (Math.abs(x + 5) < 1.5 && z >= 5.75 && z < 6.46 && y < 3.5) ||
    (x > -6.2 && x < 7.25 && z > -12 && z < 7.35 && y >= 12.3 && y < 16.8) ||
    (x > -9.5 && x < 18.13 && z > -8.9 && z < 5.8 && y < 14.5) ||
    (x > -3.2 && x < 4.85 && z > -14 && z < 7.41 && y < 17.9) ||
    (Math.hypot(x + 9.65, z - 4.6) < 2.6 && y < 21) ||
    (Math.hypot(x - 10.3, z - 4.4) < 3.05 && y < 21.1) ||
    (Math.hypot(x - 16.6, z - 4.5) < 4.51 && y < 6.16) ||
    (Math.hypot(x - 5.38, z - 4.91) < 2.94 && y < 8.85)
  )
}
