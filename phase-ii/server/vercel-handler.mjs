import { makeApp } from './app.mjs'

function origin() {
  if (process.env.OLU_ORIGIN) return process.env.OLU_ORIGIN
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://127.0.0.1:5174'
}

function requestUrl(req) {
  const search = req.url?.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
  const original = [req.headers['x-forwarded-uri'], req.headers['x-invoke-path'], req.url]
    .map(value => String(value || '').split('?')[0])
    .find(value => /^\/api\/(?!\[\.\.\.path\])/.test(value))
  if (original) return original + search
  const raw = req.query?.path
  const parts = (Array.isArray(raw) ? raw : String(raw || '').split('/')).filter(Boolean)
  const trimmed = parts[0] === 'api' ? parts.slice(1) : parts
  if (trimmed.length) return `/api/${trimmed.join('/')}${search}`
  const url = req.url || '/api'
  return url.startsWith('/api') ? url : `/api${url.startsWith('/') ? url : `/${url}`}`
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
  let instance
  try {
    instance = await makeApp({ dataDir: '/tmp/olu', origin: origin() })
    await instance.app.ready()
    req.url = requestUrl(req)
    await new Promise((resolve, reject) => {
      res.on('finish', resolve)
      res.on('close', resolve)
      res.on('error', reject)
      instance.app.server.emit('request', req, res)
    })
  } catch (error) {
    if (!res.headersSent) sendJson(res, 500, { error: publicError(error) })
  } finally {
    await instance?.db.close().catch(() => {})
  }
}
