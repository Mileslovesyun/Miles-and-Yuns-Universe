function fail(res, error) {
  const message = String(error?.message || error).replace(/postgres(?:ql)?:\/\/\S+/gi, '[database]')
  res.statusCode = 500
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.end(JSON.stringify({ error: message || 'Server unavailable' }))
}

export default async function handler(req, res) {
  try {
    const { default: inner } = await import('../../../server/vercel-handler.mjs')
    await inner(req, res)
  } catch (error) {
    fail(res, error)
  }
}
