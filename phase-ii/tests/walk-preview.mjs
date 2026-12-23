// With Vite and the world running, temporarily supply a synthetic API on 4174.
import { mkdtemp, rm, mkdir, copyFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { makeApp } from '../server/app.mjs'

const dir = await mkdtemp(join(tmpdir(), 'walk-preview-'))
const env = {...process.env, MILES_SYNTHETIC_PASSPHRASE:randomUUID(), YUN_SYNTHETIC_PASSPHRASE:randomUUID()}
const run = promisify(execFile)
let app
try {
  await run(process.execPath,[`${process.cwd()}/scripts/provision.mjs`],{cwd:dir,env})
  const dataDir = join(dir,'.local-data')
  await mkdir(join(dataDir,'characters'),{recursive:true})
  for(const file of ['pair.webp','miles.webp','yun.webp','miles-block.glb','yun-block.glb']){
    await copyFile(`.local-data/characters/${file}`,join(dataDir,'characters',file))
  }
  app = (await makeApp({dataDir})).app
  await app.listen({host:'127.0.0.1',port:4174})
  console.log((await run(process.execPath,['tests/browser.mjs','--characters',...process.argv.slice(2)],{env})).stdout)
} finally {
  await app?.close()
  await rm(dir,{recursive:true,force:true,maxRetries:3})
}
