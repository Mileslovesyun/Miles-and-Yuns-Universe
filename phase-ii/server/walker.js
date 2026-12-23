import { Box3, Group, PerspectiveCamera, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Keep each rigid sleeve, cuff and hand together, and shoes with their leg.
function limbs(body) {
  const yun = body.name === 'Yun'
  const groups = new Map()
  body.updateMatrixWorld(true)
  for (const mesh of [...body.children]) {
    const arm = /^(sleeve|roll|ruffle|arm|finger|thumb)/.test(mesh.name)
    if (!arm && !/^(leg|trousers|turnup|sole|toe|heel|strap)/.test(mesh.name)) continue
    const side = Math.sign(new Box3().setFromObject(mesh).getCenter(new Vector3()).x)
    const key = `${arm}:${side}`
    if (!groups.has(key)) {
      const pivot = new Group()
      pivot.position.y = arm ? (yun ? 1.26 : 1.34) : (yun ? .87 : .92)
      body.add(pivot)
      groups.set(key, {pivot, swing: side * (arm ? -.24 : yun ? .26 : .36)})
    }
    const {pivot} = groups.get(key)
    mesh.position.sub(pivot.position)
    pivot.add(mesh)
  }
  return [...groups.values()]
}

async function loadActor(bytes) {
  const {scene} = await new GLTFLoader().parseAsync(bytes, '')
  return {scene, joints: limbs(scene.children[0]), phase: 0, strength: 0, previous: new Vector3()}
}

function stride(actor, distance, dt, reduced) {
  actor.phase += distance * 4.6
  actor.strength = reduced ? 0 : distance > .0001 ? 1 : Math.max(0, actor.strength - dt * 7)
  const swing = Math.sin(actor.phase) * actor.strength
  for (const {pivot, swing: amount} of actor.joints) pivot.rotation.x = swing * amount
  return swing
}

export function walker(redraw) {
  const follow = new PerspectiveCamera()
  const previous = new Vector3()
  let actor, peer, loaded = false
  window.addEventListener('message', async event => {
    if (event.source !== parent) return
    const data = event.data
    try {
      if (!loaded && data instanceof ArrayBuffer) {
        loaded = true
        actor = await loadActor(data)
        actor.scene.visible = false
        redraw()
      } else if (data?.type === 'world:peer-model' && data.bytes instanceof ArrayBuffer) {
        peer = await loadActor(data.bytes)
        peer.scene.visible = false
        redraw()
      } else if (data?.type === 'world:peer') {
        if (peer) peer.pose = data.pose
        redraw()
      }
    } catch {
      document.querySelector('canvas').dataset.avatar = 'unavailable'
    }
  })
  return (scene, camera, active, dt, reduced) => {
    if (!actor) return
    if (!actor.scene.parent) scene.add(actor.scene)
    if (peer && !peer.scene.parent) scene.add(peer.scene)
    if (!active) {
      actor.scene.visible = false
      if (peer) peer.scene.visible = false
      return
    }
    const p = camera.position
    if (!actor.scene.visible) previous.copy(p)
    actor.scene.visible = true
    const distance = Math.hypot(p.x - previous.x, p.z - previous.z)
    previous.copy(p)
    const swing = stride(actor, distance, dt, reduced)
    actor.scene.rotation.y = camera.rotation.y + Math.PI
    actor.scene.position.set(p.x, p.y - 1.65, p.z)
    if (peer?.pose) {
      const target = new Vector3(peer.pose.x, peer.pose.y - 1.65, peer.pose.z)
      // Keep both bodies readable when they share a spawn; this is not a teleport.
      if (target.distanceTo(actor.scene.position) < .45) target.x += .7
      const yaw = peer.pose.yaw + Math.PI
      if (!peer.scene.visible || reduced || peer.scene.position.distanceTo(target) > 2) {
        peer.scene.position.copy(target)
        peer.scene.rotation.y = yaw
      } else {
        const blend = 1 - Math.exp(-dt / 0.08)
        peer.scene.position.lerp(target, blend)
        const turn = Math.atan2(Math.sin(yaw - peer.scene.rotation.y), Math.cos(yaw - peer.scene.rotation.y))
        peer.scene.rotation.y += turn * blend
      }
      const moved = peer.scene.visible ? peer.scene.position.distanceTo(peer.previous) : 0
      peer.previous.copy(peer.scene.position)
      peer.scene.visible = true
      stride(peer, peer.pose.moving || moved > .002 ? Math.max(moved, .01) : 0, dt, reduced)
    } else if (peer) peer.scene.visible = false
    follow.copy(camera)
    follow.rotation.x = Math.min(.08, Math.max(-.85, camera.rotation.x - .21))
    follow.position.y -= .44
    follow.translateZ(camera.aspect < .8 ? 3.8 : 3.2)
    const data = document.querySelector('canvas').dataset
    data.avatar = actor.scene.children[0].name
    data.stride = swing.toFixed(3)
    data.peer = peer?.scene.visible ? peer.scene.children[0].name : ''
    data.pose = [p.x, p.y, p.z, camera.rotation.y, distance > .0001 ? 1 : 0].join(',')
    return follow
  }
}
