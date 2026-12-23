import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { makeApp } from '../server/app.mjs'
import { hashPassword, digest, token } from '../server/security.mjs'
import { io as socketClient } from 'socket.io-client'

test('shared walk consent, museum frames and pair-only writing', async () => {
  const root = await mkdtemp(join(tmpdir(), 'olu-together-'))
  const instance = await makeApp({ dataDir: root })
  const cookies = {}
  const sockets = []
  const request = (person, url, method = 'GET', payload) => instance.app.inject({
    method, url,
    headers: { host: '127.0.0.1:4174', cookie: cookies[person], ...(method !== 'GET' ? { 'x-olu-csrf': '1', 'content-type': 'application/json' } : {}) },
    payload: method === 'GET' ? undefined : payload ?? {},
  })
  try {
    for (const person of ['miles', 'yun']) {
      await instance.db.query('INSERT INTO person(id,name,password_hash) VALUES($1,$2,$3)', [person, person, await hashPassword(person + '-together-pass')])
      await instance.db.query('INSERT INTO read_state(person) VALUES($1)', [person])
      const login = await instance.app.inject({
        method: 'POST', url: '/api/login',
        headers: { host: '127.0.0.1:4174', 'content-type': 'application/json' },
        payload: { person, password: person + '-together-pass', label: 'together' },
      })
      cookies[person] = login.headers['set-cookie'].split(';')[0]
    }
    const memory = await request('miles', '/api/memories', 'POST', { title: 'Lantern evening', day: '2026-12-23', description: 'Synthetic museum note' })
    assert.equal(memory.statusCode, 200)
    const frames = (await request('yun', '/api/frames')).json()
    assert.equal(frames.length, 4)
    const placed = await request('yun', '/api/frames', 'PUT', { host: frames[0].host, memoryId: memory.json().id, revision: 0 })
    assert.equal(placed.statusCode, 200)
    assert.equal((await request('miles', '/api/frames', 'PUT', { host: frames[0].host, memoryId: null, revision: 0 })).statusCode, 412)
    await request('miles', '/api/diaries', 'POST', { title: 'Only mine', body: 'Private synthetic page', day: '2026-12-23', audience: 'private' })
    await request('miles', '/api/diaries', 'POST', { title: 'Ours', body: 'Shared synthetic page', day: '2026-12-23', audience: 'shared' })
    const yunPages = (await request('yun', '/api/diaries')).json()
    assert.equal(yunPages.some(page => page.title === 'Only mine'), false)
    assert.equal(yunPages.some(page => page.title === 'Ours'), true)
    const letter = await request('miles', '/api/letters', 'POST', { title: 'For later', body: 'Sealed synthetic letter' })
    const sealed = (await request('yun', '/api/letters')).json().find(item => item.id === letter.json().id)
    assert.equal(sealed.body, '')
    assert.equal((await request('yun', `/api/letters/${letter.json().id}/open`, 'POST')).json().body, 'Sealed synthetic letter')
    await request('yun', '/api/capsules', 'POST', { title: 'Tomorrow', body: 'Hidden until opened', openAt: new Date(Date.now() + 86400000).toISOString() })
    const waiting = (await request('miles', '/api/capsules')).json()[0]
    assert.equal(waiting.body, '')
    assert.equal(waiting.open, false)
    assert.equal((await request('yun', '/api/diaries')).json().some(page => page.body === 'Private synthetic page'), false)

    const address = await instance.app.listen({ host: '127.0.0.1', port: 0 })
    const connect = async person => {
      const socket = socketClient(address, {
        transports: ['websocket'], reconnection: false,
        extraHeaders: { Cookie: cookies[person], Origin: 'http://127.0.0.1:5174' },
      })
      sockets.push(socket)
      await new Promise((ok, no) => { socket.once('connect', ok); socket.once('connect_error', no) })
      return socket
    }
    const miles = await connect('miles')
    const yun = await connect('yun')
    const once = (socket, event) => new Promise(ok => socket.once(event, ok))
    miles.emit('world.join'); yun.emit('world.join')
    await once(miles, 'world.state'); await once(yun, 'world.state')
    miles.emit('world.pose', { x: 0, y: 1.65, z: 9, yaw: 0, moving: false })
    await new Promise(resolve => setTimeout(resolve, 80))
    yun.emit('world.join')
    const solo = await once(yun, 'world.state')
    assert.equal(solo.peer, null)
    miles.emit('world.invite', { anchorId: 'square.south' })
    const invited = await once(yun, 'world.state')
    assert.equal(invited.share.status, 'invited')
    yun.emit('world.answer', { accept: true })
    const shared = await Promise.race([once(yun, 'world.state'), once(miles, 'world.state')])
    assert.equal(shared.share.status, 'active')
    miles.emit('world.pose', { x: 0.2, y: 1.65, z: 9, yaw: 0.1, moving: true })
    const peer = await once(yun, 'world.peer')
    assert.equal(peer.z, 9)
    miles.emit('world.pose', { x: 80, y: 1.65, z: 9, yaw: 0, moving: true })
    await new Promise(resolve => setTimeout(resolve, 80))
    const spare = await connect('miles')
    spare.emit('world.join')
    const watching = await once(spare, 'world.state')
    assert.equal(watching.you, false)
    const takenWait = once(spare, 'world.state')
    const releasedWait = once(miles, 'world.state')
    spare.emit('world.takeover')
    assert.equal((await takenWait).you, true)
    assert.equal((await releasedWait).you, false)
  } finally {
    sockets.forEach(socket => socket.disconnect())
    await instance.app.close()
    await rm(root, { recursive: true, force: true })
  }
})
