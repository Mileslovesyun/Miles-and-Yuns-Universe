import { randomUUID } from 'node:crypto'
import { meetingPoints } from './meeting-points.mjs'
import { acceptPose } from './nav.mjs'

const other = person => person === 'miles' ? 'yun' : 'miles'
const anchors = new Set(meetingPoints.map(point => point.id))

async function currentShare(db) {
  const result = await db.query('SELECT id, from_person AS "from", to_person AS "to", anchor_id AS "anchorId", status FROM world_share ORDER BY updated_at DESC LIMIT 1')
  return result.rows[0] || null
}

async function poseOf(db, person) {
  const result = await db.query('SELECT x, y, z, yaw, moving, updated_at AS at FROM world_pose WHERE person=$1', [person])
  if (!result.rows.length) return null
  const row = result.rows[0]
  return { x: row.x, y: row.y, z: row.z, yaw: row.yaw, moving: row.moving, at: new Date(row.at).getTime() }
}

export async function worldSnapshot(db, identity) {
  const person = identity.person
  const share = await currentShare(db)
  const seat = await db.query('SELECT device_id FROM world_seat WHERE person=$1', [person])
  const visible = share && (share.status === 'active' || share.from === person || share.to === person) ? share : null
  return {
    controller: seat.rows[0]?.device_id || null,
    share: visible,
    peer: share?.status === 'active' ? await poseOf(db, other(person)) : null,
    anchors: meetingPoints,
    you: seat.rows[0]?.device_id === identity.device_id,
  }
}

export async function joinWorld(db, identity) {
  await db.query(
    `INSERT INTO world_seat(person, device_id, updated_at) VALUES($1,$2,now())
     ON CONFLICT (person) DO UPDATE SET updated_at=now()`,
    [identity.person, identity.device_id]
  )
  const seat = await db.query('SELECT device_id FROM world_seat WHERE person=$1', [identity.person])
  if (!seat.rows.length) {
    await db.query('INSERT INTO world_seat(person, device_id) VALUES($1,$2)', [identity.person, identity.device_id])
  }
  return worldSnapshot(db, identity)
}

export async function takeWorld(db, identity) {
  await db.query(
    `INSERT INTO world_seat(person, device_id, updated_at) VALUES($1,$2,now())
     ON CONFLICT (person) DO UPDATE SET device_id=$2, updated_at=now()`,
    [identity.person, identity.device_id]
  )
  return worldSnapshot(db, identity)
}

export async function inviteWorld(db, identity, anchorId) {
  const seat = await db.query('SELECT device_id FROM world_seat WHERE person=$1', [identity.person])
  if (seat.rows[0]?.device_id !== identity.device_id) return worldSnapshot(db, identity)
  if (!anchors.has(anchorId) || await currentShare(db)) return worldSnapshot(db, identity)
  await db.query(
    'INSERT INTO world_share(id, from_person, to_person, anchor_id, status) VALUES($1,$2,$3,$4,$5)',
    [randomUUID(), identity.person, other(identity.person), anchorId, 'invited']
  )
  return worldSnapshot(db, identity)
}

export async function answerWorld(db, identity, accept) {
  const share = await currentShare(db)
  if (!share || share.to !== identity.person || share.status !== 'invited') return worldSnapshot(db, identity)
  if (accept) await db.query('UPDATE world_share SET status=$1, updated_at=now() WHERE id=$2', ['active', share.id])
  else {
    await db.query('DELETE FROM world_share WHERE id=$1', [share.id])
    await db.query('DELETE FROM world_pose')
  }
  return worldSnapshot(db, identity)
}

export async function leaveWorld(db, identity) {
  await db.query('DELETE FROM world_share')
  await db.query('DELETE FROM world_pose')
  await db.query('DELETE FROM world_seat WHERE person=$1 AND device_id=$2', [identity.person, identity.device_id])
  return worldSnapshot(db, identity)
}

export async function poseWorld(db, identity, pose) {
  const seat = await db.query('SELECT device_id FROM world_seat WHERE person=$1', [identity.person])
  if (seat.rows[0]?.device_id !== identity.device_id) return worldSnapshot(db, identity)
  const previous = await poseOf(db, identity.person)
  const elapsed = previous ? (Date.now() - previous.at) / 1000 : 1
  if (!await acceptPose(previous, pose, elapsed)) return worldSnapshot(db, identity)
  await db.query(
    `INSERT INTO world_pose(person, x, y, z, yaw, moving, updated_at)
     VALUES($1,$2,$3,$4,$5,$6,now())
     ON CONFLICT (person) DO UPDATE SET x=$2, y=$3, z=$4, yaw=$5, moving=$6, updated_at=now()`,
    [identity.person, pose.x, pose.y, pose.z, pose.yaw, !!pose.moving]
  )
  return worldSnapshot(db, identity)
}
