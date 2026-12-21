// Matched low-resolution diagnostic. Readback includes GPU completion, unlike renderer.render alone.
import { chromium } from 'playwright'
import { instrument } from './audit-bindings.mjs'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const output = process.argv[2]
mkdirSync(output, { recursive: true })
const url = process.env.MOONPINE_URL || 'http://localhost:4320'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 440, height: 288 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await instrument(page)
  await page.addInitScript(() => {
    window.tasks = []
    new PerformanceObserver((records) =>
      window.tasks.push(
        ...records.getEntries().map((t) => [t.startTime, t.duration]),
      ),
    ).observe({ type: 'longtask' })
  })
  await page.goto(url + '/?interior&castle&still&walk=garden')
  await page.waitForSelector('canvas[data-ready=true][data-position]', {
    timeout: 180000,
  })
  const startup = await page.evaluate(() => {
    const gl = window.audit.renderer.getContext(),
      debug = gl.getExtension('WEBGL_debug_renderer_info')
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
    const maps = performance
      .getEntriesByType('resource')
      .filter((e) => e.name.includes('/assets/interior/') || e.name.includes('/assets/residence/'))
    const firstTexture = Math.min(...maps.map((e) => e.startTime))
    return {
      userAgent: navigator.userAgent,
      renderer: debug
        ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
        : 'unavailable',
      viewport: [innerWidth, innerHeight],
      pixels: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      readyReadbackMs: performance.now(),
      firstTexture,
      textureCount: maps.length,
      tasks: window.tasks,
      marks: performance
        .getEntriesByType('measure')
        .map((e) => [e.name, e.duration]),
    }
  })
  console.log('startup', JSON.stringify(startup).slice(0, 480))
  if (process.env.STARTUP_ONLY) {
    writeFileSync(output + '/startup.json', JSON.stringify(startup, null, 2))
    assert.deepEqual(errors, [])
  } else {
    const tour = JSON.parse(
      readFileSync('tools/interior/residence.json', 'utf8'),
    )
    const poses = {
      entrance: [-5, 1.65, 7.35, -5, 1.65, 2.22],
      hall: [-5, 1.65, 5, -5.19, 2, 0.2],
      ...Object.fromEntries(
        ['salon', 'bedroom', 'study', 'library'].map((k) => [
          k,
          tour[k].slice(1),
        ]),
      ),
      dome: [8.55, 17.1775, 3.94, 10.3, 18, 4.4],
      garden: [14.76, 1.97, 4.4, 16.6, 2.4, 4.5],
      return: [-5, 1.65, 7.35, -5, 1.65, 2.22],
    }
    const frames = []
    for (const [name, v] of Object.entries(poses)) {
      const { png, ...stats } = await page.evaluate(
        ([name, [x, y, z, u, w, q]]) => {
          const { scene, camera, renderer: r, house, update } = window.audit
          const h = house()
          const gl = r.getContext()
          const start = performance.now()
          for (const d of h.doors)
            d.target = Number(
              name !== 'return' &&
                (d.id === 'D051' ||
                  (name === 'garden' && d.id === 'W087') ||
                  (name === 'dome' && d.id === 'Dome')),
            )
          if (h.tick(1)) r.shadowMap.needsUpdate = true
          camera.position.set(35 + x, 25 + y, z - 245)
          camera.lookAt(35 + u, 25 + w, q - 245)
          camera.fov = 72
          camera.updateProjectionMatrix()
          update(0, false, camera, r, 'low', true)
          r.info.reset()
          r.render(scene, camera)
          gl.readPixels(
            0,
            0,
            1,
            1,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            new Uint8Array(4),
          )
          const ms = performance.now() - start
          const memory = { ...r.info.memory },
            { calls, triangles } = r.info.render
          const rooms = scene.getObjectByName('Interior • spatial study')
          let buffers = 0,
            texBytes = 0,
            objects = 0
          const images = new Set(),
            arrays = new Set()
          rooms.traverse((o) => {
            if (!o.isMesh) return
            objects++
            for (const a of [
              ...Object.values(o.geometry.attributes),
              o.geometry.index,
            ]) {
              if (!a || arrays.has(a.array.buffer)) continue
              arrays.add(a.array.buffer)
              buffers += a.array.byteLength
            }
            for (const t of Object.values(o.material)) {
              if (!t?.isTexture || images.has(t)) continue
              images.add(t)
              texBytes +=
                t.image.width *
                t.image.height *
                (t.isDataTexture ? t.image.data.byteLength / (t.image.width * t.image.height) : 4) *
                (t.generateMipmaps ? 4 / 3 : 1)
            }
          })
          return {
            name,
            ms,
            calls,
            triangles,
            memory,
            objects,
            buffers,
            texBytes,
            visible: rooms.visible,
            png: r.domElement.toDataURL(),
          }
        },
        [name, v],
      )
      assert.equal(stats.visible, name !== 'return')
      console.log(name, stats.calls, stats.triangles, Math.round(stats.ms))
      writeFileSync(
        output + '/' + name + '.png',
        Buffer.from(png.split(',')[1], 'base64'),
      )
      frames.push(stats)
      writeFileSync(
        output + '/profile.json',
        JSON.stringify({ startup, frames }, null, 2),
      )
    }
    if (process.env.CYCLES)
      await (await import('./cycles.mjs')).cycles(page, output)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
