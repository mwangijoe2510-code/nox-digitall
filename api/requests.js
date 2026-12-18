import { configured, getJSON, setJSON, verifyToken, body, send } from './_lib.js'
export default async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false, requests: [] })
  try {
    if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
    if (req.method === 'GET') return send(res, 200, { configured: true, requests: (await getJSON('nox:requests', [])) || [] })
    if (req.method === 'PATCH') {
      const { id, status } = body(req)
      const list = (await getJSON('nox:requests', [])) || []
      await setJSON('nox:requests', list.map((o) => (o.id === id ? { ...o, status: String(status).slice(0, 20) } : o)))
      return send(res, 200, { ok: true })
    }
    if (req.method === 'DELETE') {
      const { id } = body(req)
      const list = (await getJSON('nox:requests', [])) || []
      await setJSON('nox:requests', list.filter((o) => o.id !== id))
      return send(res, 200, { ok: true })
    }
    return send(res, 405, { error: 'Method not allowed' })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
