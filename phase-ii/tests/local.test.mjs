import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile, cp, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { makeApp } from '../server/app.mjs'
import { hashPassword, digest } from '../server/security.mjs'
import sharp from 'sharp'
import { io as socketClient } from 'socket.io-client'
import { token } from '../server/security.mjs'
import { unzipSync } from 'fflate'

test('synthetic identity, ordered persistence, media access and recovery copy', async () => {
  const root = await mkdtemp(join(tmpdir(), 'olu-synthetic-'))
  const dataDir = join(root, 'live')
  let instance
  const request = async (cookie, url, method = 'GET', payload) => {
    const response = await instance.app.inject({
      method, url,
      headers: { host: '127.0.0.1:4174', ...(cookie ? { cookie } : {}),
        ...(method !== 'GET' ? { 'x-olu-csrf': '1', 'content-type': 'application/json' } : {}) },
      payload: method === 'GET' ? undefined : payload ?? {}
    })
    return response
  }
  try {
    instance = await makeApp({ dataDir })
    for (const person of ['miles', 'yun']) {
      await instance.db.query('INSERT INTO person(id,name,password_hash) VALUES($1,$2,$3)',
        [person, person, await hashPassword(person + '-synthetic-passphrase-2026')])
      await instance.db.query('INSERT INTO read_state(person) VALUES($1)', [person])
    }
    assert.equal((await request(null, '/api/messages')).statusCode, 401)
    assert.equal((await instance.app.inject({ method: 'POST', url: '/api/login',
      headers: { host: '127.0.0.1:4174', origin: 'https://foreign.example', 'content-type': 'application/json' },
      payload: { person: 'miles', password: 'wrong' } })).statusCode, 403)
    const login = async person => {
      const response = await request(null, '/api/login', 'POST', { person, password: person + '-synthetic-passphrase-2026', label: 'test profile' })
      assert.equal(response.statusCode, 200)
      return response.headers['set-cookie'].split(';')[0]
    }
    let miles = await login('miles'), yun = await login('yun')
    assert.equal((await request(null, '/api/characters/yun-block')).statusCode, 401)
    assert.equal((await request(miles, '/api/characters/unknown-block')).statusCode, 404)
    assert.equal((await request(miles, '/api/characters/yun-block')).statusCode, 404)
    await instance.db.exec('CREATE TABLE IF NOT EXISTS queue_probe (id int PRIMARY KEY,val int NOT NULL); INSERT INTO queue_probe(id,val) VALUES(1,0) ON CONFLICT DO NOTHING;')
    let entered, release
    const inside = new Promise(ok => { entered = ok })
    const gate = new Promise(ok => { release = ok })
    const rollback = instance.atomic(async tx => {
      await tx.query('UPDATE queue_probe SET val=1 WHERE id=1')
      entered()
      await gate
      throw new Error('synthetic rollback')
    }).catch(error => error.message)
    await inside
    const observer = instance.db.query('SELECT val FROM queue_probe WHERE id=1')
    release()
    assert.equal(await rollback, 'synthetic rollback')
    assert.equal((await observer).rows[0].val, 0, 'other query waited for rollback')
    assert.equal((await instance.app.inject({ method: 'POST', url: '/api/messages',
      headers: { host: '127.0.0.1:4174', cookie: miles, 'content-type': 'application/json' },
      payload: { clientId: randomUUID(), body: 'CSRF attempt' } })).statusCode, 403)
    const body = { clientId: randomUUID(), body: '晚安, Yun. Good night.', kind: 'text' }
    const send = await request(miles, '/api/messages', 'POST', body)
    assert.equal(send.statusCode, 200, send.body)
    assert.equal(send.json().seq, 1)
    assert.equal((await request(miles, '/api/messages', 'POST', body)).json().seq, 1)
    assert.equal((await request(miles, '/api/messages', 'POST', { ...body, body: 'Changed replay' })).statusCode, 409)
    const second = await request(yun, '/api/messages', 'POST', { clientId: randomUUID(), body: 'Good morning, Miles.', replyTo: 1 })
    assert.equal(second.json().seq, 2)
    const history = (await request(yun, '/api/messages')).json()
    assert.equal(history.length, 2)
    assert.equal(history[0].body, body.body)
    assert.equal(history[1].replyTo, 1)
    assert.equal((await request(yun, '/api/messages?q=%E6%99%9A%E5%AE%89')).json().length, 1)
    await request(yun, '/api/read', 'POST', { seq: 2 })
    await request(yun, '/api/read', 'POST', { seq: 1 })
    assert.equal((await request(yun, '/api/read')).json().yun, 2)
    const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#816f9c' } }).png().toBuffer()
    assert.equal((await request(miles, '/api/media', 'POST', { name: 'fake.png', mime: 'image/png', data: Buffer.from('executable').toString('base64') })).statusCode, 415)
    const uploadKey = randomUUID()
    const uploaded = { name: 'synthetic.png', mime: 'image/png', data: png.toString('base64'), uploadKey }
    const media = await request(miles, '/api/media', 'POST', uploaded)
    assert.equal(media.statusCode, 200, media.body)
    const mediaId = media.json().id
    assert.equal((await request(miles, '/api/media', 'POST', uploaded)).json().id, mediaId, 'lost acknowledgement upload retry')
    const changedPng = await sharp({ create: { width: 2, height: 2, channels: 3, background: '#5e7c42' } }).png().toBuffer()
    assert.equal((await request(miles, '/api/media', 'POST', { ...uploaded, data: changedPng.toString('base64') })).statusCode, 409)
    await assert.rejects(instance.db.query(`INSERT INTO message(seq,id,client_id,sender,kind,body,media_id)
      VALUES(99999,$1,$2,'miles','image','','missing-media')`, [randomUUID(), randomUUID()]), /foreign key/i)
    assert.equal((await request(yun, `/api/media/${mediaId}/content`)).statusCode, 404)
    assert.equal(digest(await readFile(join(dataDir, 'media', mediaId))), digest(png))
    const msg = await request(miles, '/api/messages', 'POST', { clientId: randomUUID(), kind: 'image', body: 'A tiny synthetic moment', mediaId })
    assert.equal(msg.json().seq, 3)
    assert.equal((await request(yun, `/api/media/${mediaId}/content`, 'GET')).statusCode, 200)
    assert.equal((await request(yun, `/api/media/${mediaId}/content`, 'GET')).rawPayload.length, png.length)
    assert.equal((await request(yun, `/api/media/${mediaId}/content`, 'GET')).headers['cache-control'], 'private, no-store')
    await unlink(join(dataDir, 'media', mediaId))
    await unlink(join(dataDir, 'media', mediaId + '.webp'))
    const kept = await request(yun, `/api/media/${mediaId}/content?preview=1`, 'GET')
    assert.equal(kept.statusCode, 200, 'preview survives missing disk files')
    assert.equal(kept.headers['content-type'], 'image/webp')
    const original = await request(yun, `/api/media/${mediaId}/content`, 'GET')
    assert.equal(original.statusCode, 200, 'original survives missing disk files')
    assert.equal(original.rawPayload.length, png.length)
    const partKey = randomUUID()
    const part = await request(miles, '/api/media/parts', 'POST', {
      name: 'chunk.png', mime: 'image/png', data: png.toString('base64'), uploadKey: partKey, index: 0, total: 1, bytes: png.length
    })
    assert.equal(part.statusCode, 200, part.body)
    const finished = await request(miles, '/api/media/complete', 'POST', {
      name: 'chunk.png', mime: 'image/png', uploadKey: partKey, total: 1, bytes: png.length
    })
    assert.equal(finished.statusCode, 200, finished.body)
    const mp4 = Buffer.alloc(32); mp4.write('xxxxftypisom')
    const videoKey = randomUUID()
    assert.equal((await request(miles, '/api/media/parts', 'POST', {
      name: 'clip.mp4', mime: 'video/mp4', data: mp4.toString('base64'), uploadKey: videoKey, index: 0, total: 1, bytes: mp4.length
    })).statusCode, 200)
    const video = await request(miles, '/api/media/complete', 'POST', {
      name: 'clip.mp4', mime: 'video/mp4', uploadKey: videoKey, total: 1, bytes: mp4.length
    })
    assert.equal(video.statusCode, 200, video.body)
    const videoMsg = await request(miles, '/api/messages', 'POST', { clientId: randomUUID(), kind: 'video', body: '', mediaId: video.json().id })
    assert.equal(videoMsg.statusCode, 200, videoMsg.body)
    const played = await request(yun, `/api/media/${video.json().id}/content`, 'GET')
    assert.equal(played.statusCode, 200)
    assert.equal(played.headers['content-type'], 'video/mp4')
    assert.equal(played.rawPayload.length, mp4.length)
    const partial = await instance.app.inject({ method: 'GET', url: `/api/media/${mediaId}/content`,
      headers: { host: '127.0.0.1:4174', cookie: yun, range: 'bytes=0-7' } })
    assert.equal(partial.statusCode, 206)
    assert.equal(partial.rawPayload.length, 8)
    assert.equal((await instance.app.inject({ method: 'GET', url: `/api/media/${mediaId}/content`,
      headers: { host: '127.0.0.1:4174', range: 'bytes=0-7' } })).statusCode, 401)
    assert.equal((await request(yun, '/api/media/not-found/content')).statusCode, 404)
    const memory = await request(yun, '/api/memories', 'POST', { title: 'A local example', day: '2026-12-22', mediaId, sourceSeq: 3 })
    assert.equal(memory.statusCode, 200, memory.body)
    assert.equal((await request(miles, '/api/memories')).json().length, 1)
    assert.equal((await request(miles, `/api/memories/${memory.json().id}`, 'DELETE')).statusCode, 404)
    assert.equal((await request(yun, '/api/export')).json().memories.length, 1)
    const exportZip = await request(yun, '/api/export.zip')
    assert.equal(exportZip.statusCode, 200)
    const archived = unzipSync(new Uint8Array(exportZip.rawPayload))
    assert.equal(digest(archived[`media/${mediaId}`]), digest(png), 'offline export preserved original bytes')
    assert.equal(JSON.parse(Buffer.from(archived['manifest.json']).toString()).media.find(item => item.id === mediaId).sha256, digest(png))
    const album = await request(miles, '/api/albums', 'POST', { title: 'A private winter' })
    assert.equal(album.statusCode, 200)
    const joint = await request(yun, '/api/memories', 'POST', {
      title: 'Contributor-owned', day: '2026-12-22', albumId: album.json().id
    })
    assert.equal(joint.statusCode, 200)
    assert.equal((await request(miles, `/api/memories/${joint.json().id}`, 'DELETE')).statusCode, 404)
    assert.equal((await request(miles, '/api/alerts')).json().length >= 1, true)
    const portrait = await request(miles, '/api/media', 'POST', { name: 'face.png', mime: 'image/png', data: png.toString('base64') })
    assert.equal(portrait.statusCode, 200, portrait.body)
    assert.equal((await request(miles, '/api/profile/photo', 'POST', { mediaId: portrait.json().id })).statusCode, 200)
    assert.equal((await request(yun, '/api/profile')).json().miles, portrait.json().id)
    assert.equal((await request(yun, `/api/media/${portrait.json().id}/content?preview=1`)).statusCode, 200)
    assert.equal((await request(yun, '/api/push/key')).json().publicKey.length > 20, true)
    assert.equal((await request(yun, '/api/push/subscribe', 'POST', { endpoint: 'https://push.example/sub', keys: { p256dh: 'abc', auth: 'def' } })).statusCode, 200)
    assert.equal((await instance.db.query('SELECT count(*)::int AS n FROM push_subscription WHERE person=$1', ['yun'])).rows[0].n, 1)
    assert.equal((await request(yun, '/api/logout', 'POST')).statusCode, 200)
    assert.equal((await instance.db.query('SELECT count(*)::int AS n FROM push_subscription WHERE person=$1', ['yun'])).rows[0].n, 0)
    yun = await login('yun')
    const devices = (await request(miles, '/api/devices')).json()
    assert.equal(devices.length, 1)
    assert.equal((await request(yun, `/api/devices/${devices[0].id}`, 'DELETE')).statusCode, 404)
    await instance.app.close()
    instance = await makeApp({ dataDir })
    assert.equal((await request(miles, '/api/messages')).json().length, 4, 'restart kept messages')
    assert.equal((await request(yun, '/api/memories')).json().length, 2, 'restart kept memories')
    await instance.app.close()
    instance = null
    await cp(dataDir, join(root, 'restore'), { recursive: true })
    instance = await makeApp({ dataDir: join(root, 'restore') })
    assert.equal((await request(yun, '/api/messages')).json().length, 4)
    assert.equal((await request(yun, `/api/media/${mediaId}/content`, 'GET')).rawPayload.length, png.length, 'restore kept media bytes')
    await request(yun, '/api/messages/1/bookmark', 'POST', { hidden: true })
    assert.deepEqual((await request(yun, '/api/hidden')).json(), [1])
    assert.equal((await request(yun, '/api/messages')).json().length, 3)
    assert.equal((await request(miles, '/api/messages')).json().length, 4)
    await request(miles, `/api/devices/${devices[0].id}`, 'DELETE')
    assert.equal((await request(miles, '/api/messages')).statusCode, 401)
    assert.equal((await request(yun, '/api/messages')).statusCode, 200)
    assert.equal((await request(null, '/api/memories')).statusCode, 401)
  } finally {
    if (instance) await instance.app.close()
    await rm(root, { recursive: true, force: true })
  }
})

test('live socket is fenced when its synthetic session expires', async () => {
  const root = await mkdtemp(join(tmpdir(), 'olu-socket-'))
  const instance = await makeApp({ dataDir: root })
  let socket
  try {
    await instance.db.query('INSERT INTO person(id,name,password_hash) VALUES($1,$2,$3)', ['yun', 'Yun', await hashPassword('synthetic-socket-passphrase')])
    const deviceId = randomUUID(), secret = token()
    await instance.db.query('INSERT INTO device(id,person,label) VALUES($1,$2,$3)', [deviceId, 'yun', 'synthetic'])
    await instance.db.query(`INSERT INTO session(digest,device_id,person,expires_at)
      VALUES($1,$2,$3,now()+interval '1 day')`, [digest(secret), deviceId, 'yun'])
    const address = await instance.app.listen({ host: '127.0.0.1', port: 0 })
    socket = socketClient(address, {
      transports: ['websocket'], reconnection: false,
      extraHeaders: { Cookie: `olu_session=${secret}`, Origin: 'http://127.0.0.1:5174' }
    })
    await Promise.race([
      new Promise((ok, no) => { socket.once('connect', ok); socket.once('connect_error', no) }),
      new Promise((_, no) => setTimeout(() => no(new Error('socket connect timeout')), 5000))
    ])
    await instance.db.query('UPDATE session SET expires_at=now()-interval \'1 second\' WHERE digest=$1', [digest(secret)])
    instance.notify('yun', 'messages')
    await Promise.race([
      new Promise(ok => socket.once('disconnect', ok)),
      new Promise((_, no) => setTimeout(() => no(new Error('expired socket kept receiving')), 5000))
    ])
    assert.equal(socket.connected, false)
  } finally {
    socket?.disconnect()
    await instance.app.close()
    await rm(root, { recursive: true, force: true })
  }
})
