import { configured, getJSON, setJSON, verifyToken, body, send } from './_lib.js'
export default async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false })
  try {
    if (req.method === 'GET') {
      res.setHeader('cache-control', 'public, s-maxage=5, stale-while-revalidate=30')
      res.statusCode = 200
      res.setHeader('content-type', 'application/json')
      return res.end(JSON.stringify({ configured: true, content: await getJSON('nox:content') }))
    }
    if (req.method === 'PUT') {
      if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
      const b = body(req)
      const s = JSON.stringify(b)
      if (s.length > 950000) return send(res, 413, { error: 'Content is too large. Remove some inline images or use Media uploads.' })
      await setJSON('nox:content', b)
      return send(res, 200, { ok: true, bytes: s.length })
    }
    return send(res, 405, { error: 'Method not allowed' })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
