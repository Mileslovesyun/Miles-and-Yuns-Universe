import { randomUUID } from 'node:crypto'
import { meetingPoints } from './meeting-points.mjs'
import { acceptPose } from './nav.mjs'

const other = person => person === 'miles' ? 'yun' : 'miles'
const anchors = new Set(meetingPoints.map(point => point.id))

export function attachWorld(io, auth) {
  const seats = new Map()
  const poses = new Map()
  let share = null

  const snapshot = person => ({
    controller: seats.get(person) || null,
    share: share && (share.status === 'active' || share.from === person || share.to === person)
      ? { id: share.id, status: share.status, anchorId: share.anchorId, from: share.from, to: share.to }
      : null,
    peer: share?.status === 'active' ? poses.get(other(person)) || null : null,
    anchors: meetingPoints,
  })

  const emitPerson = async (person, event, payload) => {
    for (const socket of await io.in(`person:${person}`).fetchSockets()) {
      if (await auth(socket.data.secret)) socket.emit(event, payload)
    }
  }

  const publish = async () => {
    for (const person of ['miles', 'yun']) {
      for (const socket of await io.in(`person:${person}`).fetchSockets()) {
        if (await auth(socket.data.secret)) socket.emit('world.state', { ...snapshot(person), you: seats.get(person) === socket.id })
      }
    }
  }

  io.on('connection', socket => {
    const { person, device_id: deviceId } = socket.data.identity
    socket.on('world.join', async () => {
      if (!await auth(socket.data.secret)) return socket.disconnect(true)
      if (!seats.has(person)) seats.set(person, socket.id)
      socket.emit('world.state', { ...snapshot(person), you: seats.get(person) === socket.id, deviceId })
    })
    socket.on('world.takeover', async () => {
      if (!await auth(socket.data.secret)) return socket.disconnect(true)
      seats.set(person, socket.id)
      await publish()
    })
    socket.on('world.invite', async ({ anchorId } = {}) => {
      if (!await auth(socket.data.secret) || seats.get(person) !== socket.id) return
      if (!anchors.has(anchorId) || share) return
      share = { id: randomUUID(), from: person, to: other(person), anchorId, status: 'invited' }
      await publish()
    })
    socket.on('world.answer', async ({ accept } = {}) => {
      if (!await auth(socket.data.secret) || !share || share.to !== person || share.status !== 'invited') return
      share = accept ? { ...share, status: 'active' } : null
      if (!share) poses.clear()
      await publish()
    })
    socket.on('world.leaveShare', async () => {
      if (!await auth(socket.data.secret)) return
      share = null
      poses.clear()
      await publish()
    })
    socket.on('world.pose', async pose => {
      if (!await auth(socket.data.secret) || seats.get(person) !== socket.id) return
      const previous = poses.get(person)
      const elapsed = previous ? (Date.now() - previous.at) / 1000 : 1
      if (!await acceptPose(previous, pose, elapsed)) return
      poses.set(person, { x: pose.x, y: pose.y, z: pose.z, yaw: pose.yaw, moving: !!pose.moving, at: Date.now() })
      if (share?.status === 'active') await emitPerson(other(person), 'world.peer', poses.get(person))
    })
    socket.on('disconnect', async () => {
      if (seats.get(person) === socket.id) seats.delete(person)
      if (share && (share.from === person || share.to === person)) {
        share = null
        poses.clear()
      } else poses.delete(person)
      await publish()
    })
  })
}
