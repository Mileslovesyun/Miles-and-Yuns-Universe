import { makeApp } from './app.mjs'

let pending

function origin() {
  if (process.env.OLU_ORIGIN) return process.env.OLU_ORIGIN
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://127.0.0.1:5174'
}

async function app() {
  if (!pending) {
    pending = makeApp({ dataDir: '/tmp/olu', origin: origin() }).then(instance => instance.app)
  }
  const instance = await pending
  await instance.ready()
  return instance
}

function requestUrl(req) {
  const path = req.query?.path
  const search = req.url?.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
  if (Array.isArray(path) && path.length) return `/api/${path.join('/')}${search}`
  if (typeof path === 'string' && path) return `/api/${path}${search}`
  const url = req.url || '/api'
  return url.startsWith('/api') ? url : `/api${url.startsWith('/') ? url : `/${url}`}`
}

async function readBody(req) {
  if (req.body !== undefined) return req.body
  if (!req || typeof req[Symbol.asyncIterator] !== 'function') return undefined
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  if (!chunks.length) return undefined
  return Buffer.concat(chunks.map(chunk => Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
}

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function publicError(error) {
  const message = String(error?.message || error || 'Server unavailable')
    .replace(/postgres(?:ql)?:\/\/\S+/gi, '[database]')
    .replace(/password=\S+/gi, 'password=[hidden]')
  return message.slice(0, 180) || 'Server unavailable'
}

export default async function handler(req, res) {
  try {
    const instance = await app()
    const method = req.method || 'GET'
    const payload = method === 'GET' || method === 'HEAD' ? undefined : await readBody(req)
    const response = await instance.inject({
      method,
      url: requestUrl(req),
      headers: req.headers,
      payload,
    })
    res.statusCode = response.statusCode
    for (const [key, value] of Object.entries(response.headers)) {
      if (value !== undefined) res.setHeader(key, value)
    }
    res.end(response.rawPayload)
  } catch (error) {
    pending = null
    sendJson(res, 500, { error: publicError(error) })
  }
}
