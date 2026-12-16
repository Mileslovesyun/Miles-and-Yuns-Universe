import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 720 } })
  page.on('pageerror', console.error)
  await page.route('http://localhost:5173/', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<body style="margin:0"></body>',
    }),
  )
  await page.goto('http://localhost:5173/')
  await page.evaluate(
    async ([stage, asset]) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const { GLTFLoader } =
        await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
      const { scene } = await new GLTFLoader().loadAsync(
        '/art/blender/' + asset + '.glb',
      )
      const renderer = new T.WebGLRenderer({ antialias: true })
      document.body.replaceChildren(renderer.domElement)
      renderer.setSize(960, 720)
      scene.background = new T.Color('#8d9bb7')
      const camera = new T.PerspectiveCamera(44, 4 / 3, 0.1, 100)
      camera.position.set(7, 7, 21)
      camera.lookAt(0, 5, 1)
      const light = new T.DirectionalLight(0xffe9cc, 2.5)
      light.position.set(-6, 9, 5)
      scene.add(light, new T.HemisphereLight(0xffffff, 0xbbcddd, 1.65))
      if (stage === '8') {
        const { finish } = await (
          await import('/src/world/surfaces.ts')
        ).surfaces()
        scene.traverse((m) => {
          if (m.isMesh) m.material = finish(m.material)
        })
      }
      if (stage === '7')
        scene.traverse((m) => {
          if (m.isMesh) m.material = new T.MeshNormalMaterial()
        })
      if (asset === 'square') {
        camera.position.set(-6, 14, 26)
        camera.lookAt(0, 5, 0)
        camera.fov = 62
        camera.updateProjectionMatrix()
      }
      renderer.setClearColor(0x93a3c7)
      renderer.render(scene, camera)
    },
    [process.argv[2], process.argv[3] || 'bakery'],
  )
  await page.screenshot({
    path:
      'evidence/C/' +
      (process.argv[3] || 'bakery') +
      '-' +
      process.argv[2] +
      '.png',
  })
} finally {
  await browser.close()
}
