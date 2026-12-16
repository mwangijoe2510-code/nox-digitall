import crypto from 'node:crypto'
import { configured, kv, verifyToken, body, send } from './_lib.js'
export default async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false })
  try {
    if (req.method === 'GET') {
      const id = String((req.query && req.query.id) || new URL(req.url, 'http://x').searchParams.get('id') || '').replace(/[^a-z0-9]/gi, '')
      const v = id && (await kv(['GET', 'nox:media:' + id]))
      const m = v && /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(v)
      if (!m) return send(res, 404, { error: 'Not found' })
      res.statusCode = 200
      res.setHeader('content-type', m[1])
      res.setHeader('cache-control', 'public, max-age=31536000, immutable')
      return res.end(Buffer.from(m[2], 'base64'))
    }
    if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
    if (req.method === 'POST') {
      const { dataUrl } = body(req)
      if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(dataUrl || '')) return send(res, 400, { error: 'Images only (png, jpg, webp, gif)' })
      if (dataUrl.length > 900000) return send(res, 413, { error: 'Image too large after compression (max ~650KB)' })
      const id = crypto.randomBytes(8).toString('hex')
      await kv(['SET', 'nox:media:' + id, dataUrl])
      await kv(['SADD', 'nox:media:index', id])
      return send(res, 200, { id, url: '/api/media?id=' + id })
    }
    if (req.method === 'DELETE') {
      const { id } = body(req)
      const clean = String(id || '').replace(/[^a-z0-9]/gi, '')
      await kv(['DEL', 'nox:media:' + clean])
      await kv(['SREM', 'nox:media:index', clean])
      return send(res, 200, { ok: true })
    }
    return send(res, 405, { error: 'Method not allowed' })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
