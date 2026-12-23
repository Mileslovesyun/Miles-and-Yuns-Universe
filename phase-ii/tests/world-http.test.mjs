import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { makeApp } from '../server/app.mjs'
import { hashPassword } from '../server/security.mjs'

test('http world invite keeps solo poses private until both accept', async () => {
  const root = await mkdtemp(join(tmpdir(), 'olu-world-http-'))
  const instance = await makeApp({ dataDir: root })
  const cookies = {}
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
    await instance.db.query('INSERT INTO character_asset(id,mime,bytes) VALUES($1,$2,$3)', ['miles-block', 'model/gltf-binary', Buffer.from('glb-bytes')])
    const model = await request('yun', '/api/characters/miles-block')
    assert.equal(model.statusCode, 200)
    assert.equal(model.body, 'glb-bytes')
    await request('miles', '/api/world/join', 'POST')
    await request('yun', '/api/world/join', 'POST')
    await request('miles', '/api/world/pose', 'POST', { x: 0, y: 1.65, z: 9, yaw: 0, moving: false })
    const solo = (await request('yun', '/api/world/live')).json()
    assert.equal(solo.peer, null)
    const invited = (await request('miles', '/api/world/invite', 'POST', { anchorId: 'square.south' })).json()
    assert.equal(invited.share.status, 'invited')
    const answered = (await request('yun', '/api/world/answer', 'POST', { accept: true })).json()
    assert.equal(answered.share.status, 'active')
    await request('miles', '/api/world/pose', 'POST', { x: 0.2, y: 1.65, z: 9, yaw: 0.1, moving: true })
    const shared = (await request('yun', '/api/world/live')).json()
    assert.equal(shared.peer.z, 9)
    const ended = (await request('miles', '/api/world/leaveShare', 'POST')).json()
    assert.equal(ended.share, null)
    const rejoined = (await request('miles', '/api/world/join', 'POST')).json()
    assert.equal(rejoined.you, true)
    const invitedAgain = (await request('miles', '/api/world/invite', 'POST', { anchorId: 'square.tree' })).json()
    assert.equal(invitedAgain.share.status, 'invited')
  } finally {
    await instance.app.close()
    await rm(root, { recursive: true, force: true })
  }
})
