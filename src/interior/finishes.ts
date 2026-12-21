import * as T from 'three'

// Repeat lengths in metres. Pigments are sRGB and scalar controls are linear.
export const finishes = {
  walnut: [0x552f24,.42,0,1.8],
  oak: [0x946044,.54,0,1.8],
  parquet: [0x855031,.36,0,2.4],
  polishedStone: [0xb9b3ab,.29,0,2.4],
  marble: [0xeee5d5,.24,0,3],
  plaster: [0xe7d9c1,.86,0,2],
  velvet: [0x20365d,.88,0,.32],
  upholstery: [0x88434a,.79,0,.48],
  leather: [0x65372a,.45,0,.45],
  linen: [0xe0cfaa,.91,0,.28],
  brass: [0xd5aa60,.35,1,.62],
  agedGold: [0xc49850,.43,1,.56],
  ceramic: [0xb3c5cf,.21,0,.8],
  paper: [0xefe0c1,.94,0,.3],
  bookCloth: [0x344c44,.81,0,.32],
} as const

export type Finish = keyof typeof finishes
type Maps = Partial<Record<'map'|'roughnessMap'|'normalMap'|'metalnessMap',T.Texture>>

// Call once per batch. The caller owns all returned resources. Pixel sources
// can be shared with immutable maps but sampler state must stay independent.
export function interiorFinish(name:Finish,maps:Maps={}) {
  const [color,roughness,metalness,repeat] = finishes[name]
  const material = new T.MeshStandardMaterial({name:'Interior • '+name,
    color:maps.map?0xffffff:color,roughness,metalness,fog:false,side:T.DoubleSide})
  for(const channel of Object.keys(maps) as (keyof Maps)[]){
    const source=maps[channel]
    if(!source) continue
    const texture=source.clone()
    texture.colorSpace=channel==='map'?T.SRGBColorSpace:T.NoColorSpace
    texture.wrapS=texture.wrapT=T.RepeatWrapping
    texture.repeat.setScalar(1/repeat)
    texture.flipY=true
    texture.needsUpdate=true
    material[channel]=texture
  }
  material.addEventListener('dispose',()=>{
    for(const channel of Object.keys(maps) as (keyof Maps)[]) material[channel]?.dispose()
  })
  return material
}

export type FloorFinish = 'polishedStone'|'parquet'
export const finishByBatch = new Map<number,Finish>([
  [0x20365d,'velvet'],[0x613826,'walnut'],[0xa99076,'oak'],[0xd3cabc,'plaster'],
  [0xead8b6,'marble'],[0xbe8647,'agedGold'],[0xd5aa60,'brass'],
])
export function architecturalMaterials(){
  return loadFinishes(['polishedStone','parquet',...finishByBatch.values()])
}

// These tangent-space maps face positive Z. Three reconstructs Z for RG8
// normals, preserving the full XY resolution and the original source PNGs.
export function packedNormals(rgba: Uint8ClampedArray, width: number, height: number) {
  if (rgba.length !== width * height * 4) throw Error('Invalid normal map dimensions')
  const xy = new Uint8Array(width * height * 2)
  for (let i=0, j=0; i<rgba.length; i+=4) {
    xy[j++] = rgba[i]
    xy[j++] = rgba[i+1]
  }
  const texture = new T.DataTexture(xy,width,height,T.RGFormat)
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.flipY = true
  texture.needsUpdate = true
  return texture
}

// Furnishings request only their own finishes when instantiated.
export async function loadFinishes(names:readonly Finish[]){
  const loader = new T.TextureLoader()
  const canvas = typeof document === 'undefined' ? undefined : document.createElement('canvas')
  const context = canvas?.getContext('2d',{willReadFrequently:true})
  const materials = new Map<Finish,T.MeshStandardMaterial>()
  await Promise.all([...new Set(names)].map(async name=>{
    const [map,normalMap]=await Promise.all(['albedo','normal'].map(channel =>
      loader.loadAsync('/assets/interior/'+name+'-'+channel+'.png')))
    let normal: T.Texture = normalMap
    if (canvas && context) {
      const image = normalMap.image as HTMLImageElement
      if (canvas.width !== image.width) canvas.width = image.width
      if (canvas.height !== image.height) canvas.height = image.height
      context.drawImage(image,0,0)
      const pixels = context.getImageData(0,0,image.width,image.height)
      normal = packedNormals(pixels.data,image.width,image.height)
    }
    materials.set(name,interiorFinish(name,{map,normalMap:normal}))
    if (normal !== normalMap) normal.dispose()
    map.dispose()
    normalMap.dispose()
  }))
  return materials
}

// ExtrudeGeometry emits non-indexed triangles. Keep soffits and rims in the
// stone batch and project only the upward faces in continuous metre space.
export function splitSlab(g:T.BufferGeometry){
  const pos=g.getAttribute('position'), normals=g.getAttribute('normal')
  const top:number[]=[],rest:number[]=[],uv:number[]=[]
  for(let i=0;i<pos.count;i+=3){
    const face=normals.getY(i)>.999?top:rest
    for(let j=i;j<i+3;j++){
      const x=pos.getX(j),z=pos.getZ(j)
      face.push(x,pos.getY(j),z)
      if(face===top) uv.push(x,-z)
    }
  }
  const geometry=(vertices:number[])=>{
    const part=new T.BufferGeometry()
    part.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    part.computeVertexNormals()
    return part
  }
  return {top:geometry(top).setAttribute('uv',new T.Float32BufferAttribute(uv,2)),rest:geometry(rest)}
}

// Use one plane per triangle, with a common origin in castle metres.
export function projectFinish(g:T.BufferGeometry, wood=false){
  const size=new T.Vector3()
  if(wood){
    g.computeBoundingBox()
    g.boundingBox!.getSize(size)
  }
  const p=g.getAttribute('position'),n=g.getAttribute('normal')
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
  for(let i=0;i<p.count;i+=3){
    const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
    const flat=Math.abs(ny)>Math.max(Math.abs(nx),Math.abs(nz))
    const side=Math.abs(nx)>Math.abs(nz)
    // Grain follows V. Rotate a quarter turn without mirroring the normal map.
    const rotate=wood && (flat ? size.x>size.z : (side?size.z:size.x)>size.y)
    for(let j=i;j<i+3;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      if(flat) uv.setXY(j,x,-z*Math.sign(ny))
      else uv.setXY(j,side?-z*Math.sign(nx):x*Math.sign(nz),y)
      if(rotate) uv.setXY(j,-uv.getY(j),uv.getX(j))
    }
  }
  g.setAttribute('uv',uv)
}
