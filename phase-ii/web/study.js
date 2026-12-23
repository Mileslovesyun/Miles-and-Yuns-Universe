import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

function place(root, x) {
  root.scale.setScalar(100)
  root.position.set(x, 0, 0)
  root.traverse(obj => {
    if (obj.isMesh) {
      obj.castShadow = false
      obj.receiveShadow = false
    }
  })
  return root
}

export function mount(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-100, 100, 100, -100, 1, 900)
  camera.position.set(0, 89, 430)
  scene.add(new T.HemisphereLight(0xfff6ed, 0xc5b7c5, 1.8))
  for (const [x, y, z, power] of [[90, 180, 130, 2], [-100, 190, -90, 3]]) {
    const light = new T.DirectionalLight(0xfff3dd, power)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const actors = []
  let angle = 0, mode = 'rest', frame, disposed = false
  const loader = new GLTFLoader()
  Promise.all(['yun-block', 'miles-block'].map(id => loader.loadAsync(`/api/characters/${id}`))).then(files => {
    if (disposed) return
    files.forEach((file, i) => {
      const root = place(file.scene, i ? 38 : -38)
      scene.add(root)
      actors.push(root)
    })
    canvas.dataset.study = 'glb'
    draw()
  }).catch(() => {
    canvas.dataset.study = 'error'
  })

  function draw() {
    cancelAnimationFrame(frame)
    const t = performance.now() / 1000
    for (const [i, root] of actors.entries()) {
      root.rotation.y = angle * Math.PI / 180
      root.position.y = mode === 'walk' ? Math.abs(Math.sin(t * 5)) * 1.2 : 0
      root.rotation.z = mode === 'wave' ? Math.sin(t * 6) * 0.03 * (i ? 1 : -1) : 0
    }
    renderer.render(scene, camera)
    if (mode !== 'rest') frame = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientWidth, false)
    draw()
  })
  observer.observe(canvas)
  return {
    pose(degrees, state) { angle = degrees; mode = state; draw() },
    dispose() {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      const resources = new Set()
      scene.traverse(o => { if (o.isMesh) { resources.add(o.geometry); resources.add(o.material) } })
      resources.forEach(r => r.dispose())
      renderer.dispose()
    }
  }
}
