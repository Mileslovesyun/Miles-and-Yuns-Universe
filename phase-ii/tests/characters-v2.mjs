// Technical check of the private V2 study: node tests/characters-v2.mjs
// Uses the real limb grouping from server/walker.js. Says nothing about visual quality.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Box3, Group, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const file = name => new URL(`../${name}`, import.meta.url)
const source = await readFile(file('server/walker.js'), 'utf8')
const start = source.indexOf('function limbs')
const limbs = new Function('Box3', 'Group', 'Vector3', `${source.slice(start, source.indexOf('async function loadActor'))}; return limbs`)(Box3, Group, Vector3)

for (const [name, low, high] of [['Yun', 1.60, 1.67], ['Miles', 1.69, 1.74]]) {
  const bytes = await readFile(file(`.local-data/characters/v2/${name.toLowerCase()}-v2.glb`))
  const { scene } = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
  const body = scene.children[0]
  assert.equal(body.name, name)
  const box = new Box3().setFromObject(body)
  assert.ok(Math.abs(box.min.y) < .001, 'soles on the ground')
  assert.ok(box.max.y > low && box.max.y < high, `height ${box.max.y}`)
  let triangles = 0
  body.traverse(node => {
    if (!node.isMesh) return
    triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3
    for (const value of node.geometry.attributes.position.array) assert.ok(Number.isFinite(value))
  })
  const joints = limbs(body)
  assert.equal(joints.length, 4)
  const counts = joints.map(joint => joint.pivot.children.length)
  assert.equal(counts[0], counts[1])
  assert.equal(counts[2], counts[3])
  for (const { pivot } of joints) {
    pivot.updateMatrixWorld(true)
    const part = new Box3().setFromObject(pivot)
    assert.ok(part.min.x > -.02 || part.max.x < .02, 'a limb group stays on its own side')
  }
  const draws = body.getObjectsByProperty('isMesh', true).length
  console.log(`PASS ${name}: height ${box.max.y.toFixed(3)} m, ${triangles} triangles, ${draws} draws, ${(bytes.length / 1e6).toFixed(2)} MB, limb parts ${counts}`)
}
const frozen = JSON.parse(await readFile(file('art/versions/v1.json'), 'utf8'))
for (const item of frozen.files) {
  const digest = createHash('sha256').update(await readFile(file(`.local-data/characters/${item.name}`))).digest('hex')
  assert.equal(digest, item.sha256, `${item.name} is still V1`)
}
console.log(`PASS V1: ${frozen.files.length} files in use are unchanged`)
