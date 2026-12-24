import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import { Server as SocketServer } from 'socket.io'
import { mkdir, readFile, writeFile, rename, rm } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { openStore } from './store.mjs'
import { token, digest, verifyPassword, assertId } from './security.mjs'
import { zipSync, strToU8 } from 'fflate'
import * as webpush from 'web-push'

import { castleFloors, frameHosts, meetingPoints } from './meeting-points.mjs'
import { answerWorld, inviteWorld, joinWorld, leaveShareWorld, leaveWorld, poseWorld, takeWorld, touchWorld } from './world-http.mjs'

const bad = (statusCode, message) => Object.assign(new Error(message), { statusCode })
const other = person => person === 'miles' ? 'yun' : 'miles'
const plain = value => typeof value === 'string' ? value.trim() : ''
const integer = value => Number.isSafeInteger(Number(value)) && Number(value) >= 0 ? Number(value) : 0
const maxText = (value, limit, required = false) => {
  const text = plain(value)
  if (text.length > limit || (required && !text)) throw bad(400, 'Invalid text')
  return text
}
const imageTool = async () => (await import('sharp')).default
const silentIo = {
  close() {},
  use() {},
  on() {},
  to() { return { disconnectSockets() {} } },
  in() { return { async fetchSockets() { return [] } } },
}

export async function makeApp({ dataDir = resolve('.local-data'), origin = process.env.OLU_ORIGIN || 'http://127.0.0.1:5174' } = {}) {
  const rawDb = await openStore(dataDir)
  let chain = Promise.resolve()
  const schedule = work => {
    const result = chain.then(work)
    chain = result.catch(() => {})
    return result
  }
  // PGlite has one connection. Every nontransactional operation must wait for
  // the transaction queue, otherwise it could run inside a different request's BEGIN.
  const db = {
    query: (...args) => schedule(() => rawDb.query(...args)),
    exec: (...args) => schedule(() => rawDb.exec(...args)),
    close: () => schedule(() => rawDb.close()),
  }
  await mkdir(join(dataDir, 'media'), { recursive: true })
  const app = Fastify({ logger: false, bodyLimit: 15 * 1024 * 1024 })
  await app.register(cookie)
  const attempts = new Map()
  const io = process.env.VERCEL ? silentIo : new SocketServer(app.server, { path: '/socket.io', cors: { origin, credentials: true } })
  const auth = async value => {
    if (!value) return null
    const r = await db.query(
      `SELECT s.person,s.device_id FROM session s JOIN device d ON d.id=s.device_id
       WHERE s.digest=$1 AND s.revoked_at IS NULL AND d.revoked_at IS NULL AND s.expires_at>now()`,
      [digest(value)]
    )
    return r.rows[0] || null
  }
  const emitAuthorized = async (person, event, payload) => {
    for (const socket of await io.in(`person:${person}`).fetchSockets()) {
      if (await auth(socket.data.secret)) socket.emit(event, payload)
      else socket.disconnect(true)
    }
  }
  const notify = (person, kind) => void emitAuthorized(person, 'changed', { kind }).catch(() => {})
  async function vapidKeys() {
    if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
      return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY }
    }
    if (process.env.VERCEL) return null
    const path = join(dataDir, 'vapid.json')
    try { return JSON.parse(await readFile(path, 'utf8')) }
    catch {
      const keys = webpush.generateVAPIDKeys()
      await writeFile(path, JSON.stringify(keys), { flag: 'wx' }).catch(() => {})
      try { return JSON.parse(await readFile(path, 'utf8')) } catch { return keys }
    }
  }
  async function pushTo(person, payload) {
    const keys = await vapidKeys()
    if (!keys) return
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:miles@our-little-universe.local', keys.publicKey, keys.privateKey)
    const rows = (await db.query('SELECT id,endpoint,p256dh,auth FROM push_subscription WHERE person=$1', [person])).rows
    await Promise.all(rows.map(async row => {
      try {
        await webpush.sendNotification({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } }, JSON.stringify(payload), { TTL: 86400, urgency: 'high' })
      } catch (error) {
        if (error?.statusCode === 404 || error?.statusCode === 410) await db.query('DELETE FROM push_subscription WHERE id=$1', [row.id])
      }
    }))
  }
  const output = m => ({
    seq: Number(m.seq), id: m.id, sender: m.sender, kind: m.kind, body: m.deleted_at ? '' : m.body,
    replyTo: m.reply_to ? Number(m.reply_to) : null, mediaId: m.deleted_at ? null : m.media_id,
    createdAt: m.created_at, editedAt: m.edited_at, deleted: !!m.deleted_at, pinned: !!m.pinned,
    reactions: m.reactions || [], bookmarked: !!m.bookmarked
  })
  const atomic = work => {
    const run = async () => {
      await rawDb.exec('BEGIN')
      try { const result = await work(rawDb); await rawDb.exec('COMMIT'); return result }
      catch (e) { await rawDb.exec('ROLLBACK'); throw e }
    }
    return schedule(run)
  }
  app.addHook('onRequest', async (req) => {
    const host = req.headers.host
    const publicHost = process.env.OLU_PUBLIC_HOST
    if (!host || !( /^127\.0\.0\.1:\d+$/.test(host) || (publicHost && host === publicHost) || /\.vercel\.app(?::\d+)?$/.test(host) )) throw bad(403, 'Host denied')
    if (!req.url.startsWith('/api')) return
    if (req.method !== 'GET') {
      const requestOrigin = req.headers.origin
      if (requestOrigin && requestOrigin !== origin && requestOrigin !== `http://${host}` && requestOrigin !== `https://${host}`) throw bad(403, 'Origin denied')
    }
    if (req.url.split('?')[0] === '/api/login') return
    req.identity = await auth(req.cookies.olu_session)
    if (!req.identity) throw bad(401, 'Please sign in')
    if (req.method !== 'GET' && req.headers['x-olu-csrf'] !== '1') throw bad(403, 'CSRF protection')
  })
  app.setErrorHandler((e, req, reply) => {
    reply.code(e.statusCode >= 400 && e.statusCode < 500 ? e.statusCode : 500).send({ error: e.statusCode >= 400 && e.statusCode < 500 ? e.message : 'Unexpected local error' })
  })
  io.use(async (socket, next) => {
    const raw = socket.request.headers.cookie?.match(/(?:^|;\s*)olu_session=([^;]+)/)?.[1]
    try {
      const identity = await auth(raw)
      const requestOrigin = socket.handshake.headers.origin
      const allowed = requestOrigin === origin || /^https:\/\/[\w.-]+\.vercel\.app$/.test(requestOrigin || '')
      if (!identity || !allowed) return next(new Error('Unauthorized'))
      socket.data.identity = identity
      socket.data.secret = raw
      next()
    } catch { next(new Error('Unauthorized')) }
  })
  io.on('connection', socket => {
    const { person } = socket.data.identity
    socket.join(`person:${person}`)
    socket.on('typing', async () => {
      if (!await auth(socket.data.secret)) return socket.disconnect(true)
      const now = Date.now()
      if (now - (socket.data.lastType || 0) > 1500) {
        socket.data.lastType = now
        void emitAuthorized(other(person), 'typing', { person }).catch(() => {})
      }
    })
  })
  if (!process.env.VERCEL) {
    const { attachWorld } = await import('./world-live.mjs')
    attachWorld(io, auth)
  }
  const sendMessage = async (id, input) => atomic(async tx => {
    const clientId = assertId(input.clientId)
    const kind = ['text', 'image', 'video', 'voice', 'file', 'sticker'].includes(input.kind) ? input.kind : 'text'
    const body = maxText(input.body, 6000, kind === 'text' || kind === 'sticker')
    const existing = await tx.query('SELECT * FROM message WHERE sender=$1 AND client_id=$2', [id, clientId])
    if (existing.rows.length) {
      const m = existing.rows[0]
      if (m.body !== body || m.kind !== kind || m.media_id !== (input.mediaId || null)) throw bad(409, 'Client ID reused')
      return output(m)
    }
    let mediaId = null
    if (kind !== 'text' && kind !== 'sticker') {
      mediaId = assertId(input.mediaId)
      const media = await tx.query('SELECT id,mime FROM media WHERE id=$1 AND owner=$2', [mediaId, id])
      if (!media.rows.length || (kind === 'image' && !media.rows[0].mime.startsWith('image/')) ||
          (kind === 'video' && !media.rows[0].mime.startsWith('video/')) ||
          (kind === 'voice' && !media.rows[0].mime.startsWith('audio/'))) throw bad(403, 'Media not available')
    }
    const counter = await tx.query('UPDATE chat_counter SET seq=seq+1 WHERE id=1 RETURNING seq')
    const seq = Number(counter.rows[0].seq)
    const replyTo = input.replyTo == null ? null : integer(input.replyTo)
    if (replyTo && !(await tx.query('SELECT 1 FROM message WHERE seq=$1 AND deleted_at IS NULL', [replyTo])).rows.length) throw bad(400, 'Reply unavailable')
    const result = await tx.query(
      `INSERT INTO message(seq,id,client_id,sender,kind,body,reply_to,media_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [seq, randomUUID(), clientId, id, kind, body, replyTo, mediaId]
    )
    await tx.query('INSERT INTO alert_outbox(id,person,kind,ref) VALUES($1,$2,$3,$4)', [randomUUID(), other(id), 'message', String(seq)])
    return output(result.rows[0])
  })
  app.post('/api/login', async (req, reply) => {
    const { person, password, label } = req.body || {}
    const key = `${req.ip}:${person}`
    const state = attempts.get(key) || { count: 0, until: Date.now() + 60_000 }
    if (Date.now() > state.until) { state.count = 0; state.until = Date.now() + 60_000 }
    if (++state.count > 8) throw bad(429, 'Too many attempts')
    attempts.set(key, state)
    if (!['miles', 'yun'].includes(person) || typeof password !== 'string') throw bad(401, 'Invalid identity')
    const r = await db.query('SELECT password_hash FROM person WHERE id=$1', [person])
    if (!r.rows.length || !(await verifyPassword(password, r.rows[0].password_hash))) throw bad(401, 'Invalid identity')
    attempts.delete(key)
    const id = randomUUID(), secret = token()
    await atomic(async tx => {
      await tx.query('INSERT INTO device(id,person,label) VALUES($1,$2,$3)', [id, person, maxText(label, 60) || 'Browser'])
      await tx.query(`INSERT INTO session(digest,device_id,person,expires_at)
        VALUES($1,$2,$3,now()+interval '7 days')`, [digest(secret), id, person])
    })
    reply.setCookie('olu_session', secret, { path: '/', httpOnly: true, sameSite: 'strict', secure: Boolean(process.env.VERCEL), maxAge: 7 * 86400 })
    return { person, deviceId: id }
  })
  app.get('/api/me', async req => ({ person: req.identity.person, deviceId: req.identity.device_id }))
  app.get('/api/characters/:id', async (req, reply) => {
    const id = req.params.id
    if (['yun-block', 'miles-block'].includes(id)) {
      const local = await readFile(join(dataDir, 'characters', `${id}.glb`)).catch(() => null)
      const stored = local ? null : await db.query('SELECT bytes FROM character_asset WHERE id=$1', [id])
      const bytes = local || stored?.rows[0]?.bytes
      if (!bytes) throw bad(404, 'Scale study unavailable')
      return reply.header('Cache-Control', 'private, no-store').type('model/gltf-binary').send(Buffer.from(bytes))
    }
    if (!['miles', 'yun', 'pair'].includes(id)) throw bad(404, 'Unknown character')
    const bytes = await readFile(join(dataDir, 'characters', `${id}.webp`)).catch(() => null)
    if (!bytes) throw bad(404, 'Reference unavailable')
    return reply.header('Cache-Control', 'private, no-store').type('image/webp').send(bytes)
  })
  app.post('/api/logout', async (req, reply) => {
    await db.query('DELETE FROM push_subscription WHERE device_id=$1', [req.identity.device_id])
    await db.query('UPDATE session SET revoked_at=now() WHERE digest=$1', [digest(req.cookies.olu_session)])
    io.to(`person:${req.identity.person}`).disconnectSockets(true)
    reply.clearCookie('olu_session', { path: '/' })
    return { ok: true }
  })
  app.get('/api/devices', async req => (await db.query(
    `SELECT id,label,created_at AS "createdAt" FROM device WHERE person=$1 AND revoked_at IS NULL ORDER BY created_at DESC`, [req.identity.person]
  )).rows)
  app.delete('/api/devices/:id', async (req, reply) => {
    const id = assertId(req.params.id)
    const result = await db.query('UPDATE device SET revoked_at=now() WHERE id=$1 AND person=$2 AND revoked_at IS NULL RETURNING id', [id, req.identity.person])
    if (!result.rows.length) throw bad(404, 'Device unavailable')
    await db.query('DELETE FROM push_subscription WHERE device_id=$1', [id])
    await db.query('UPDATE session SET revoked_at=now() WHERE device_id=$1', [id])
    if (id === req.identity.device_id) reply.clearCookie('olu_session', { path: '/' })
    io.to(`person:${req.identity.person}`).disconnectSockets(true)
    return { ok: true }
  })
  app.get('/api/messages', async req => {
    const before = Math.min(integer(req.query.before || 2147483647), 2147483647)
    const after = req.query.after == null ? null : integer(req.query.after)
    const search = maxText(req.query.q || '', 100)
    const r = await db.query(
      `SELECT m.*,p.seq IS NOT NULL AS pinned,b.seq IS NOT NULL AS bookmarked,
       coalesce((SELECT json_agg(json_build_object('person',person,'emoji',emoji)) FROM reaction WHERE seq=m.seq),'[]'::json) AS reactions
       FROM message m LEFT JOIN pin p ON p.seq=m.seq
       LEFT JOIN bookmark b ON b.seq=m.seq AND b.person=$1 AND b.hidden=false
       WHERE (($4::bigint IS NULL AND m.seq<$2) OR ($4::bigint IS NOT NULL AND m.seq>$4))
       AND NOT EXISTS (SELECT 1 FROM bookmark h WHERE h.seq=m.seq AND h.person=$1 AND h.hidden=true)
       AND ($3='' OR m.body ILIKE '%'||$3||'%')
       ORDER BY CASE WHEN $4::bigint IS NULL THEN m.seq END DESC,
                CASE WHEN $4::bigint IS NOT NULL THEN m.seq END ASC LIMIT 100`,
      [req.identity.person, before, search, after]
    )
    return (after === null ? r.rows.reverse() : r.rows).map(output)
  })
  app.post('/api/messages', async req => {
    const message = await sendMessage(req.identity.person, req.body || {})
    notify(other(req.identity.person), 'messages')
    notify(req.identity.person, 'messages')
    await pushTo(other(req.identity.person), { title: 'Our Little Universe', body: `${req.identity.person === 'miles' ? 'Miles' : 'Yun'} sent a message`, url: '/#chat' })
    return message
  })
  app.patch('/api/messages/:seq', async req => {
    const seq = integer(req.params.seq), body = maxText(req.body?.body, 6000, true)
    const r = await db.query(`UPDATE message SET body=$1,edited_at=now() WHERE seq=$2 AND sender=$3 AND deleted_at IS NULL AND kind='text' RETURNING *`,
      [body, seq, req.identity.person])
    if (!r.rows.length) throw bad(404, 'Message unavailable')
    notify(other(req.identity.person), 'messages')
    return output(r.rows[0])
  })
  app.delete('/api/messages/:seq', async req => {
    const seq = integer(req.params.seq)
    const r = await db.query(`UPDATE message SET body='',media_id=NULL,deleted_at=now() WHERE seq=$1 AND sender=$2 AND deleted_at IS NULL RETURNING seq`,
      [seq, req.identity.person])
    if (!r.rows.length) throw bad(404, 'Message unavailable')
    notify(other(req.identity.person), 'messages')
    return { ok: true }
  })
  app.post('/api/messages/:seq/reaction', async req => {
    const seq = integer(req.params.seq), emoji = maxText(req.body?.emoji, 16, true)
    if (!(await db.query('SELECT 1 FROM message WHERE seq=$1 AND deleted_at IS NULL', [seq])).rows.length) throw bad(404, 'Message unavailable')
    await db.query('INSERT INTO reaction(seq,person,emoji) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [seq, req.identity.person, emoji])
    notify(other(req.identity.person), 'messages')
    return { ok: true }
  })
  app.delete('/api/messages/:seq/reaction', async req => {
    await db.query('DELETE FROM reaction WHERE seq=$1 AND person=$2 AND emoji=$3', [integer(req.params.seq), req.identity.person, maxText(req.body?.emoji, 16, true)])
    notify(other(req.identity.person), 'messages')
    return { ok: true }
  })
  app.post('/api/messages/:seq/pin', async req => {
    const seq = integer(req.params.seq)
    if (!(await db.query('SELECT 1 FROM message WHERE seq=$1 AND deleted_at IS NULL', [seq])).rows.length) throw bad(404, 'Message unavailable')
    await db.query('INSERT INTO pin(seq,by_person) VALUES($1,$2) ON CONFLICT DO NOTHING', [seq, req.identity.person])
    notify(other(req.identity.person), 'messages')
    return { ok: true }
  })
  app.delete('/api/messages/:seq/pin', async req => {
    await db.query('DELETE FROM pin WHERE seq=$1', [integer(req.params.seq)])
    notify(other(req.identity.person), 'messages')
    return { ok: true }
  })
  app.post('/api/messages/:seq/bookmark', async req => {
    const seq = integer(req.params.seq)
    if (!(await db.query('SELECT 1 FROM message WHERE seq=$1', [seq])).rows.length) throw bad(404, 'Message unavailable')
    await db.query(`INSERT INTO bookmark(seq,person,hidden) VALUES($1,$2,$3)
      ON CONFLICT(seq,person) DO UPDATE SET hidden=excluded.hidden`, [seq, req.identity.person, !!req.body?.hidden])
    return { ok: true }
  })
  app.get('/api/hidden', async req => (await db.query(
    'SELECT seq FROM bookmark WHERE person=$1 AND hidden=true ORDER BY seq', [req.identity.person]
  )).rows.map(row => Number(row.seq)))
  app.get('/api/read', async req => {
    const r = await db.query('SELECT person,seq FROM read_state')
    return Object.fromEntries(r.rows.map(x => [x.person, Number(x.seq)]))
  })
  app.post('/api/read', async req => {
    const seq = integer(req.body?.seq)
    const last = await db.query('SELECT seq FROM chat_counter WHERE id=1')
    if (seq > Number(last.rows[0].seq)) throw bad(400, 'Read beyond history')
    await db.query('UPDATE read_state SET seq=greatest(seq,$1) WHERE person=$2', [seq, req.identity.person])
    notify(other(req.identity.person), 'read')
    return { ok: true }
  })
  app.get('/api/alerts', async req => (await db.query(
    'SELECT id,kind,ref,created_at AS "createdAt" FROM alert_outbox WHERE person=$1 ORDER BY created_at DESC LIMIT 50', [req.identity.person]
  )).rows)
  app.get('/api/profile', async () => {
    const rows = (await db.query('SELECT person, media_id AS "mediaId" FROM profile_photo')).rows
    return { miles: rows.find(row => row.person === 'miles')?.mediaId || null, yun: rows.find(row => row.person === 'yun')?.mediaId || null }
  })
  app.post('/api/profile/photo', async req => {
    const mediaId = req.body?.mediaId ? assertId(req.body.mediaId) : null
    if (!mediaId) {
      await db.query('DELETE FROM profile_photo WHERE person=$1', [req.identity.person])
      notify(other(req.identity.person), 'profile')
      return { mediaId: null }
    }
    const media = await db.query('SELECT mime FROM media WHERE id=$1 AND owner=$2', [mediaId, req.identity.person])
    if (!media.rows.length || !media.rows[0].mime.startsWith('image/')) throw bad(404, 'Photo unavailable')
    await db.query(
      `INSERT INTO profile_photo(person, media_id, updated_at) VALUES($1,$2,now())
       ON CONFLICT (person) DO UPDATE SET media_id=$2, updated_at=now()`,
      [req.identity.person, mediaId]
    )
    notify(other(req.identity.person), 'profile')
    return { mediaId }
  })
  app.get('/api/push/key', async () => {
    const keys = await vapidKeys()
    return { publicKey: keys?.publicKey || null }
  })
  app.post('/api/push/subscribe', async req => {
    const endpoint = maxText(req.body?.endpoint, 500, true)
    const p256dh = maxText(req.body?.keys?.p256dh, 200, true)
    const auth = maxText(req.body?.keys?.auth, 200, true)
    if (!/^https:\/\//.test(endpoint)) throw bad(400, 'Invalid subscription')
    await db.query(
      `INSERT INTO push_subscription(id,person,device_id,endpoint,p256dh,auth)
       VALUES($1,$2,$3,$4,$5,$6)
       ON CONFLICT (endpoint) DO UPDATE SET person=$2, device_id=$3, p256dh=$5, auth=$6`,
      [randomUUID(), req.identity.person, req.identity.device_id, endpoint, p256dh, auth]
    )
    return { ok: true }
  })
  app.post('/api/push/unsubscribe', async req => {
    const endpoint = maxText(req.body?.endpoint, 500, true)
    await db.query('DELETE FROM push_subscription WHERE person=$1 AND endpoint=$2', [req.identity.person, endpoint])
    return { ok: true }
  })
  const mediaFile = (id, variant = '') => join(dataDir, 'media', id + variant)
  const asBuffer = value => Buffer.isBuffer(value) ? value : Buffer.from(value)
  const decodeUpload = data => {
    if (typeof data !== 'string' || data.length > 12 * 1024 * 1024 || !/^[A-Za-z0-9+/]*={0,2}$/.test(data)) throw bad(413, 'Upload exceeds local limit')
    return Buffer.from(data, 'base64')
  }
  const sniffType = (bytes, mime) => {
    if (['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'audio/webm'].includes(mime)) return mime
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
    if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
    if (bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp'
    if (bytes.length >= 8 && bytes.toString('ascii', 4, 8) === 'ftyp') return 'video/mp4'
    if (bytes.subarray(0, 4).toString('hex') === '1a45dfa3') return 'audio/webm'
    return mime
  }
  async function readMediaBytes(id, preview) {
    const stored = await db.query('SELECT original, preview FROM media_blob WHERE id=$1', [id])
    if (stored.rows[0]) {
      const row = stored.rows[0]
      return asBuffer(preview && row.preview ? row.preview : row.original)
    }
    return readFile(mediaFile(id, preview ? '.webp' : ''))
  }
  async function writeMediaBytes(id, bytes, thumb) {
    await db.query(
      `INSERT INTO media_blob(id, original, preview) VALUES($1,$2,$3)
       ON CONFLICT (id) DO UPDATE SET original=EXCLUDED.original, preview=EXCLUDED.preview`,
      [id, bytes, thumb || null]
    )
    try {
      const temp = mediaFile(id, '.pending')
      await writeFile(temp, bytes, { flag: 'wx' })
      if (thumb) await writeFile(mediaFile(id, '.webp'), thumb, { flag: 'wx' })
      await rename(temp, mediaFile(id))
    } catch {
      await rm(mediaFile(id, '.pending'), { force: true }).catch(() => {})
    }
  }
  async function acceptUpload(person, { name, mime, bytes, uploadKey }) {
    const filename = maxText(name, 120, true)
    const type = sniffType(bytes, maxText(mime, 80) || '')
    if (bytes.length < 8 || bytes.length > 8 * 1024 * 1024) throw bad(413, 'Upload exceeds local limit')
    const photo = ['image/jpeg', 'image/png', 'image/webp'].includes(type)
    const video = ['video/mp4', 'video/quicktime'].includes(type) && bytes.toString('ascii', 4, 8) === 'ftyp'
    const voice = type === 'audio/webm' && bytes.subarray(0, 4).toString('hex') === '1a45dfa3'
    if (!photo && !video && !voice) throw bad(415, 'Unsupported or unsafe format')
    const bytesDigest = digest(bytes)
    if (uploadKey) {
      const old = await db.query('SELECT id,name,mime,bytes,digest FROM media WHERE owner=$1 AND upload_key=$2', [person, uploadKey])
      if (old.rows.length) {
        const m = old.rows[0]
        if (m.digest !== bytesDigest || m.mime !== type) throw bad(409, 'Upload key reused for different content')
        return { id: m.id, name: m.name, mime: m.mime, bytes: m.bytes }
      }
    }
    let thumb
    if (photo) {
      try {
        const sharp = await imageTool()
        const metadata = await sharp(bytes, { limitInputPixels: 24_000_000, failOn: 'error' }).metadata()
        if (!metadata.width || !metadata.height || !['jpeg', 'png', 'webp'].includes(metadata.format)) throw Error('Invalid image')
        thumb = await sharp(bytes, { limitInputPixels: 24_000_000 }).rotate().resize(640, 640, { fit: 'inside', withoutEnlargement: true })
          .toFormat('webp', { quality: 75 }).toBuffer()
      } catch { throw bad(415, 'Could not validate image') }
    }
    const id = randomUUID()
    try {
      const inserted = await db.query(
        `INSERT INTO media(id,owner,name,mime,bytes,digest,thumbnail,upload_key)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (owner,upload_key) WHERE upload_key IS NOT NULL DO NOTHING RETURNING id`,
        [id, person, filename, type, bytes.length, bytesDigest, !!thumb, uploadKey]
      )
      if (!inserted.rows.length) {
        const existing = await db.query('SELECT id,name,mime,bytes,digest FROM media WHERE owner=$1 AND upload_key=$2', [person, uploadKey])
        if (!existing.rows.length || existing.rows[0].digest !== bytesDigest || existing.rows[0].mime !== type) throw bad(409, 'Upload key conflict')
        const m = existing.rows[0]
        return { id: m.id, name: m.name, mime: m.mime, bytes: m.bytes }
      }
      await writeMediaBytes(id, bytes, thumb)
    } catch (error) {
      await db.query('DELETE FROM media_blob WHERE id=$1', [id]).catch(() => {})
      await db.query('DELETE FROM media WHERE id=$1', [id]).catch(() => {})
      await rm(mediaFile(id, '.pending'), { force: true }); await rm(mediaFile(id), { force: true }); await rm(mediaFile(id, '.webp'), { force: true })
      throw error
    }
    return { id, name: filename, mime: type, bytes: bytes.length }
  }
  app.post('/api/media', async req => {
    const { name, mime, data, uploadKey: candidateKey } = req.body || {}
    const uploadKey = candidateKey == null ? null : assertId(candidateKey)
    return acceptUpload(req.identity.person, { name, mime, bytes: decodeUpload(data), uploadKey })
  })
  app.post('/api/media/parts', async req => {
    const { name, mime, data, uploadKey: candidateKey, index, total, bytes: expected } = req.body || {}
    const uploadKey = assertId(candidateKey)
    maxText(name, 120, true); maxText(mime, 80)
    const part = integer(index), count = integer(total), size = integer(expected)
    if (count < 1 || count > 32 || part >= count || size < 8 || size > 8 * 1024 * 1024) throw bad(400, 'Invalid upload part')
    const chunk = decodeUpload(data)
    if (chunk.length < 1 || chunk.length > 512 * 1024) throw bad(413, 'Upload exceeds local limit')
    await db.query(
      `INSERT INTO media_part(owner, upload_key, part, bytes) VALUES($1,$2,$3,$4)
       ON CONFLICT (owner, upload_key, part) DO UPDATE SET bytes=EXCLUDED.bytes`,
      [req.identity.person, uploadKey, part, chunk]
    )
    return { ok: true, index: part, total: count }
  })
  app.post('/api/media/complete', async req => {
    const { name, mime, uploadKey: candidateKey, total, bytes: expected } = req.body || {}
    const uploadKey = assertId(candidateKey)
    const count = integer(total), size = integer(expected)
    if (count < 1 || count > 32 || size < 8 || size > 8 * 1024 * 1024) throw bad(400, 'Invalid upload')
    const old = await db.query('SELECT id,name,mime,bytes,digest FROM media WHERE owner=$1 AND upload_key=$2', [req.identity.person, uploadKey])
    if (old.rows.length) {
      await db.query('DELETE FROM media_part WHERE owner=$1 AND upload_key=$2', [req.identity.person, uploadKey])
      const m = old.rows[0]
      if (Number(m.bytes) !== size) throw bad(409, 'Upload key reused for different content')
      return { id: m.id, name: m.name, mime: m.mime, bytes: m.bytes }
    }
    const parts = await db.query('SELECT part, bytes FROM media_part WHERE owner=$1 AND upload_key=$2 ORDER BY part', [req.identity.person, uploadKey])
    if (parts.rows.length !== count || parts.rows.some((row, index) => Number(row.part) !== index)) throw bad(400, 'Upload is incomplete')
    const bytes = Buffer.concat(parts.rows.map(row => asBuffer(row.bytes)))
    if (bytes.length !== size) throw bad(400, 'Upload size mismatch')
    const saved = await acceptUpload(req.identity.person, { name, mime, bytes, uploadKey })
    await db.query('DELETE FROM media_part WHERE owner=$1 AND upload_key=$2', [req.identity.person, uploadKey])
    return saved
  })
  async function allowedMedia(identity, id) {
    const r = await db.query(`SELECT m.* FROM media m WHERE m.id=$1 AND
      (m.owner=$2 OR EXISTS(SELECT 1 FROM message c WHERE c.media_id=m.id AND c.deleted_at IS NULL)
       OR EXISTS(SELECT 1 FROM memory x WHERE x.media_id=m.id)
       OR EXISTS(SELECT 1 FROM profile_photo p WHERE p.media_id=m.id))`, [assertId(id), identity.person])
    if (!r.rows.length) throw bad(404, 'Media unavailable')
    return r.rows[0]
  }
  app.get('/api/media/:id', async req => {
    const m = await allowedMedia(req.identity, req.params.id)
    return { id: m.id, name: m.name, mime: m.mime, bytes: m.bytes, thumbnail: m.thumbnail }
  })
  app.get('/api/media/:id/content', async (req, reply) => {
    const m = await allowedMedia(req.identity, req.params.id)
    const preview = req.query?.preview === '1' && m.thumbnail
    const blob = await readMediaBytes(m.id, preview).catch(() => null)
    if (!blob) throw bad(404, 'Media unavailable')
    reply.header('Cache-Control', 'private, no-store')
    reply.header('X-Content-Type-Options', 'nosniff')
    reply.header('Content-Disposition', 'inline; filename="private-media"')
    reply.type(preview ? 'image/webp' : m.mime)
    const range = req.headers.range
    if (range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(range)
      if (!match) throw bad(416, 'Invalid range')
      const first = Number(match[1]), last = match[2] ? Number(match[2]) : blob.length - 1
      if (first >= blob.length || last < first || last >= blob.length) throw bad(416, 'Invalid range')
      reply.code(206).header('Content-Range', `bytes ${first}-${last}/${blob.length}`)
      return reply.send(blob.subarray(first, last + 1))
    }
    return reply.send(blob)
  })
  app.get('/api/world/map', async () => ({ anchors: meetingPoints, floors: castleFloors, hosts: frameHosts }))
  app.get('/api/world/live', async req => touchWorld(db, req.identity, req.query?.tab))
  app.post('/api/world/join', async req => joinWorld(db, req.identity, req.body?.tab))
  app.post('/api/world/takeover', async req => takeWorld(db, req.identity, req.body?.tab))
  app.post('/api/world/invite', async req => inviteWorld(db, req.identity, req.body?.anchorId, req.body?.tab))
  app.post('/api/world/answer', async req => answerWorld(db, req.identity, !!req.body?.accept, req.body?.tab))
  app.post('/api/world/leaveShare', async req => leaveShareWorld(db, req.identity, req.body?.tab))
  app.post('/api/world/leave', async req => leaveWorld(db, req.identity, req.body?.tab))
  app.post('/api/world/pose', async req => poseWorld(db, req.identity, req.body || {}, req.body?.tab))
  app.get('/api/frames', async () => {
    const rows = (await db.query(
      `SELECT host,memory_id AS "memoryId",revision,updated_by AS "updatedBy" FROM frame ORDER BY host`
    )).rows
    return frameHosts.map(host => rows.find(row => row.host === host) || { host, memoryId: null, revision: 0, updatedBy: null })
  })
  app.put('/api/frames', async req => {
    const host = maxText(req.body?.host, 80, true)
    if (!frameHosts.includes(host)) throw bad(404, 'Frame unavailable')
    const memoryId = req.body?.memoryId ? assertId(req.body.memoryId) : null
    const revision = integer(req.body?.revision)
    return atomic(async tx => {
      if (memoryId && !(await tx.query('SELECT 1 FROM memory WHERE id=$1', [memoryId])).rows.length) throw bad(404, 'Memory unavailable')
      const current = await tx.query('SELECT revision FROM frame WHERE host=$1', [host])
      if ((current.rows[0]?.revision || 0) !== revision) throw bad(412, 'Frame changed')
      await tx.query(
        `INSERT INTO frame(host,memory_id,revision,updated_by) VALUES($1,$2,1,$3)
         ON CONFLICT (host) DO UPDATE SET memory_id=$2, revision=frame.revision+1, updated_by=$3, updated_at=now()`,
        [host, memoryId, req.identity.person]
      )
      notify(other(req.identity.person), 'frames')
      return { host, memoryId, revision: revision + 1 }
    })
  })
  app.get('/api/diaries', async req => (await db.query(
    `SELECT id,author,audience,title,body,day::text,updated_at AS "updatedAt" FROM diary
     WHERE author=$1 OR audience='shared' ORDER BY day DESC,id DESC`, [req.identity.person]
  )).rows)
  app.post('/api/diaries', async req => {
    const audience = req.body?.audience === 'shared' ? 'shared' : 'private'
    const id = randomUUID()
    await db.query(
      `INSERT INTO diary(id,author,audience,title,body,day) VALUES($1,$2,$3,$4,$5,$6)`,
      [id, req.identity.person, audience, maxText(req.body?.title, 120, true), maxText(req.body?.body, 8000, true), maxText(req.body?.day, 10, true)]
    )
    if (audience === 'shared') notify(other(req.identity.person), 'diaries')
    return { id }
  })
  app.get('/api/letters', async req => (await db.query(
    `SELECT id,author,recipient,title,
      CASE WHEN recipient=$1 AND opened_at IS NULL THEN '' ELSE body END AS body,
      sealed_at AS "sealedAt", opened_at AS "openedAt"
     FROM letter WHERE author=$1 OR recipient=$1 ORDER BY sealed_at DESC`, [req.identity.person]
  )).rows)
  app.post('/api/letters', async req => {
    const id = randomUUID()
    await db.query(
      `INSERT INTO letter(id,author,recipient,title,body) VALUES($1,$2,$3,$4,$5)`,
      [id, req.identity.person, other(req.identity.person), maxText(req.body?.title, 120, true), maxText(req.body?.body, 8000, true)]
    )
    notify(other(req.identity.person), 'letters')
    return { id }
  })
  app.post('/api/letters/:id/open', async req => {
    const result = await db.query(
      `UPDATE letter SET opened_at=coalesce(opened_at,now()) WHERE id=$1 AND recipient=$2 RETURNING id,body,opened_at AS "openedAt"`,
      [assertId(req.params.id), req.identity.person]
    )
    if (!result.rows.length) throw bad(404, 'Letter unavailable')
    return result.rows[0]
  })
  app.get('/api/capsules', async req => (await db.query(
    `SELECT id,author,title, CASE WHEN open_at<=now() OR author=$1 THEN body ELSE '' END AS body,
      open_at AS "openAt", open_at<=now() AS open FROM capsule ORDER BY open_at`, [req.identity.person]
  )).rows)
  app.post('/api/capsules', async req => {
    const openAt = maxText(req.body?.openAt, 40, true)
    if (Number.isNaN(Date.parse(openAt))) throw bad(400, 'Invalid opening time')
    const id = randomUUID()
    await db.query(
      `INSERT INTO capsule(id,author,title,body,open_at) VALUES($1,$2,$3,$4,$5)`,
      [id, req.identity.person, maxText(req.body?.title, 120, true), maxText(req.body?.body, 8000, true), openAt]
    )
    notify(other(req.identity.person), 'capsules')
    return { id }
  })
  app.get('/api/albums', async () => (await db.query('SELECT id,owner,title FROM album ORDER BY created_at DESC')).rows)
  app.post('/api/albums', async req => {
    const title = maxText(req.body?.title, 80, true), id = randomUUID()
    await db.query('INSERT INTO album(id,owner,title) VALUES($1,$2,$3)', [id, req.identity.person, title])
    notify(other(req.identity.person), 'memories')
    return { id, title, owner: req.identity.person }
  })
  app.get('/api/memories', async req => {
    const search = maxText(req.query?.q || '', 80)
    const r = await db.query(
      `SELECT id,author,album_id AS "albumId",media_id AS "mediaId",source_seq AS "sourceSeq",
       title,description,place,day::text,created_at AS "createdAt" FROM memory
       WHERE $1='' OR title ILIKE '%'||$1||'%' OR description ILIKE '%'||$1||'%'
       ORDER BY day DESC,id DESC LIMIT 100`, [search])
    return r.rows
  })
  app.post('/api/memories', async req => {
    const { title, description, place, day, albumId, mediaId, sourceSeq } = req.body || {}
    const date = maxText(day, 10, true)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw bad(400, 'Invalid day')
    const id = randomUUID()
    await atomic(async tx => {
      if (albumId && !(await tx.query('SELECT 1 FROM album WHERE id=$1', [assertId(albumId)])).rows.length) throw bad(404, 'Album unavailable')
      if (mediaId) {
        const r = await tx.query(
          `SELECT 1 FROM media WHERE id=$1 AND (owner=$2 OR EXISTS(SELECT 1 FROM message
           WHERE media_id=$1 AND deleted_at IS NULL))`, [assertId(mediaId), req.identity.person])
        if (!r.rows.length) throw bad(404, 'Media unavailable')
      }
      if (sourceSeq && !(await tx.query('SELECT 1 FROM message WHERE seq=$1 AND deleted_at IS NULL', [integer(sourceSeq)])).rows.length) throw bad(404, 'Source unavailable')
      await tx.query(
        `INSERT INTO memory(id,author,album_id,media_id,source_seq,title,description,place,day)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id, req.identity.person, albumId || null, mediaId || null, sourceSeq ? integer(sourceSeq) : null,
          maxText(title, 120, true), maxText(description, 2000), maxText(place, 120), date]
      )
      await tx.query('INSERT INTO alert_outbox(id,person,kind,ref) VALUES($1,$2,$3,$4)', [randomUUID(), other(req.identity.person), 'memory', id])
    })
    notify(other(req.identity.person), 'memories')
    await pushTo(other(req.identity.person), { title: 'Our Little Universe', body: `${req.identity.person === 'miles' ? 'Miles' : 'Yun'} kept a memory`, url: '/#memories' })
    return { id }
  })
  app.delete('/api/memories/:id', async req => {
    const result = await db.query('DELETE FROM memory WHERE id=$1 AND author=$2 RETURNING id', [assertId(req.params.id), req.identity.person])
    if (!result.rows.length) throw bad(404, 'Memory unavailable')
    notify(other(req.identity.person), 'memories')
    return { ok: true }
  })
  app.get('/api/export', async (req, reply) => {
    // A local synthetic-data export, no shareable URL or mailed link.
    const [messages, memories] = await Promise.all([
      db.query(`SELECT seq,sender,kind,body,created_at FROM message WHERE deleted_at IS NULL ORDER BY seq`),
      db.query(`SELECT id,author,title,description,place,day::text,media_id FROM memory ORDER BY day`)
    ])
    reply.header('Cache-Control', 'no-store')
    return { version: 1, exportedFor: req.identity.person, messages: messages.rows, memories: memories.rows, note: 'Media originals are separately available through authenticated /api/media/:id/content; this JSON is not a complete offline media export.' }
  })
  app.get('/api/export.zip', async (req, reply) => {
    const [conversation, memories, albums, diaries, letters, capsules, assets] = await Promise.all([
      db.query('SELECT seq,sender,kind,body,media_id,created_at,deleted_at FROM message ORDER BY seq'),
      db.query('SELECT id,author,title,description,place,day::text,media_id,source_seq FROM memory ORDER BY day,id'),
      db.query('SELECT id,owner,title FROM album ORDER BY id'),
      db.query(`SELECT id,author,audience,title,body,day::text FROM diary WHERE author=$1 OR audience='shared' ORDER BY day`, [req.identity.person]),
      db.query(`SELECT id,author,recipient,title, CASE WHEN recipient=$1 AND opened_at IS NULL THEN '' ELSE body END AS body, sealed_at, opened_at FROM letter WHERE author=$1 OR recipient=$1`, [req.identity.person]),
      db.query(`SELECT id,author,title, CASE WHEN open_at<=now() OR author=$1 THEN body ELSE '' END AS body, open_at FROM capsule`, [req.identity.person]),
      db.query(`SELECT DISTINCT m.id,m.name,m.mime,m.bytes,m.digest,m.owner,m.thumbnail
        FROM media m WHERE m.owner=$1
        OR EXISTS (SELECT 1 FROM message x WHERE x.media_id=m.id AND x.deleted_at IS NULL)
        OR EXISTS (SELECT 1 FROM memory y WHERE y.media_id=m.id)`, [req.identity.person])
    ])
    const entries = {
      'README.txt': strToU8('Synthetic local development export. Messages are shared; deleted message bodies are redacted. No private diary or remote key recovery exists.\n'),
      'messages.json': strToU8(JSON.stringify(conversation.rows, null, 2)),
      'memories.json': strToU8(JSON.stringify(memories.rows, null, 2)),
      'albums.json': strToU8(JSON.stringify(albums.rows, null, 2)),
      'diaries.json': strToU8(JSON.stringify(diaries.rows, null, 2)),
      'letters.json': strToU8(JSON.stringify(letters.rows, null, 2)),
      'capsules.json': strToU8(JSON.stringify(capsules.rows, null, 2)),
    }
    const inventory = []
    let total = 0
    for (const item of assets.rows) {
      total += item.bytes
      if (total > 32 * 1024 * 1024) throw bad(413, 'Local export too large; no data removed')
      const bytes = await readMediaBytes(item.id, false)
      if (digest(bytes) !== item.digest) throw bad(500, 'Original integrity failure')
      const file = `media/${item.id}`
      entries[file] = new Uint8Array(bytes)
      inventory.push({ file, id: item.id, name: item.name, mime: item.mime, bytes: item.bytes, sha256: item.digest, owner: item.owner })
    }
    entries['manifest.json'] = strToU8(JSON.stringify({ version: 1, exportedFor: req.identity.person, media: inventory }, null, 2))
    reply.header('Cache-Control', 'private, no-store')
    reply.header('Content-Disposition', 'attachment; filename="our-universe-local-export.zip"')
    reply.type('application/zip')
    return reply.send(Buffer.from(zipSync(entries, { level: 3 })))
  })
  app.addHook('onClose', async () => { io.close(); await db.close() })
  return { app, db, io, atomic, notify, dataDir }
}
