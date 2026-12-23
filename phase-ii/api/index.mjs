import { makeApp } from '../server/app.mjs'

let pending

async function app() {
  if (!pending) {
    pending = makeApp({
      dataDir: '/tmp/olu',
      origin: process.env.OLU_ORIGIN || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://127.0.0.1:5174'),
    }).then(instance => instance.app)
  }
  const instance = await pending
  await instance.ready()
  return instance
}

export default async function handler(req, res) {
  const instance = await app()
  instance.server.emit('request', req, res)
}
