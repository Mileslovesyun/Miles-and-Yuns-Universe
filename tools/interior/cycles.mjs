// Simulate all measured waypoints on the live house. Render two samples per
// traversal, synchronously. The route timing is explicitly not a frame rate.
import './node-source.mjs'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { roomGraph } = await import('../../src/interior/graph.ts')

function traverse({ stops, links }) {
  const { house, camera, renderer, update, scene } = window.audit
  const h = house()
  const p = camera.position.clone().set(30, 26.65, -237.65)
  const gl = renderer.getContext()
  const shots = []
  const nodes = new Set()
  let ticks = 0,
    worst = 0,
    pending = 0
  const render = () => {
    const start = performance.now()
    camera.position.copy(p)
    camera.lookAt(30, 26.65, -245)
    renderer.shadowMap.needsUpdate = true
    update(0, false, camera, renderer, 'low', true)
    renderer.info.reset()
    renderer.render(scene, camera)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    const { calls, triangles } = renderer.info.render
    shots.push({ calls, triangles, ms: performance.now() - start })
  }
  const cross = ({ from, to, via }, back = false) => {
    const id = back ? from : to,
      goal = stops[id]
    for (const [x, z, door] of [
      ...(back ? [...via].reverse() : via),
      [goal.x, goal.z],
    ]) {
      h.travel(p, 35 + x - p.x, z - 245 - p.z)
      if (Math.hypot(35 + x - p.x, z - 245 - p.z) > 0.005)
        throw Error('Blocked at ' + id + ' ' + [x, z])
      if (!door) continue
      if (h.near(p)?.id !== door) throw Error('Unreachable ' + door)
      h.trigger(p)
      for (let i = 0; i < 12; i++) {
        const start = performance.now()
        h.tick(1 / 16)
        worst = Math.max(worst, performance.now() - start)
        ticks++
      }
    }
    if (
      h.room !== goal.room ||
      h.floor !== goal.floor ||
      Math.abs(p.y - 26.65 - goal.y) > 0.001
    )
      throw Error('Wrong destination ' + id)
    if (id === '01' && !back) render()
  }
  const visit = (node) => {
    nodes.add(node)
    for (const e of links.filter((e) => e.from === node)) {
      cross(e)
      visit(e.to)
      cross(e, true)
    }
  }
  const start = performance.now()
  visit('porch')
  if (
    nodes.size !== Object.keys(stops).length ||
    h.enclosed ||
    h.doors.some((d) => d.t !== 0) ||
    scene.getObjectByName('Interior • spatial study').visible
  )
    throw Error('Incomplete return')
  render()
  const routeMs = performance.now() - start - shots[0].ms - shots[1].ms
  scene.traverse((o) => {
    if (o.isMesh)
      for (const a of Object.values(o.geometry.attributes))
        pending += a.updateRanges?.length || 0
  })
  return {
    nodes: nodes.size,
    ticks,
    worstTickMs: worst,
    routeMs,
    shots,
    pending,
    ...renderer.info.memory,
    programs: renderer.info.programs.length,
  }
}

export async function cycles(page, output) {
  const cdp = await page.context().newCDPSession(page)
  const rows = []
  for (let i = 0; i <= 10; i++) {
    const result = await page.evaluate(traverse, roomGraph)
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = await cdp.send('Runtime.getHeapUsage')
    rows.push({ cycle: i, ...result, heap })
    console.log(
      'Cycle',
      i,
      result.nodes,
      result.geometries,
      result.textures,
      result.programs,
      Math.round(result.routeMs),
      heap.usedSize,
      heap.backingStorageSize,
    )
    writeFileSync(output + '/cycles.json', JSON.stringify(rows, null, 2))
  }
  for (const k of ['geometries', 'textures', 'programs', 'pending'])
    assert.equal(new Set(rows.slice(1).map((r) => r[k])).size, 1, 'growth ' + k)
}
