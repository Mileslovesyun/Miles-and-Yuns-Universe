import sharp from 'sharp'
import {readFile, mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

// Keep the supplied artwork and its derivatives out of the public build and Git.
const dir=fileURLToPath(new URL('../.local-data/characters/',import.meta.url))
const source=await readFile(process.argv[2])
const portrait=sharp(source).rotate()
const {width,height}=await portrait.metadata()
if(width!==1024 || height!==1024) throw Error('Expected the approved 1024px pair illustration')
await mkdir(dir,{recursive:true})
for(const [id,left,top,size] of [['yun',279,30,248],['miles',550,4,248],['pair',0,0,1024]]){
 await portrait.clone().extract({left,top,width:size,height:size}).webp({quality:95}).toFile(dir+id+'.webp')
}
