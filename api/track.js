import { configured, kv, kvPipe, verifyToken, body, send } from './_lib.js'
const day = (d = new Date()) => d.toISOString().slice(0, 10)
export default async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false })
  try {
    if (req.method === 'POST') {
      const { p } = body(req)
      const path = String(p || '/').slice(0, 80).replace(/[^\w/\-.]/g, '')
      const d = day()
      await kvPipe([['HINCRBY', `nox:views:${d}`, '_total', 1], ['HINCRBY', `nox:views:${d}`, path, 1], ['EXPIRE', `nox:views:${d}`, 60 * 60 * 24 * 400]])
      return send(res, 200, { ok: true })
    }
    if (req.method === 'GET') {
      if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
      const days = Array.from({ length: 30 }, (_, i) => day(new Date(Date.now() - (29 - i) * 864e5)))
      const rows = await kvPipe(days.map((d) => ['HGETALL', `nox:views:${d}`]))
      const out = days.map((d, i) => {
        const a = rows[i] || []
        const m = {}
        for (let k = 0; k < a.length; k += 2) m[a[k]] = +a[k + 1]
        return { day: d, total: m._total || 0, pages: m }
      })
      return send(res, 200, { days: out })
    }
    return send(res, 405, { error: 'Method not allowed' })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
