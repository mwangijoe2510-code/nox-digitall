import { configured, getJSON, setJSON, verifyToken, body, send } from './_lib.js'
const clean = (s, n = 200) => String(s ?? '').slice(0, n)
export default async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false, orders: [] })
  try {
    if (req.method === 'POST') {
      const o = body(req)
      if (!Array.isArray(o.items) || !o.items.length || o.items.length > 40) return send(res, 400, { error: 'Bad order' })
      const order = {
        id: clean(o.id, 24) || 'NOX-' + Date.now(),
        createdAt: Date.now(),
        status: 'new',
        name: clean(o.name, 80), phone: clean(o.phone, 30), location: clean(o.location, 160), note: clean(o.note, 400),
        items: o.items.map((i) => ({ slug: clean(i.slug, 60), name: clean(i.name, 100), colorLabel: clean(i.colorLabel, 40), color: clean(i.color, 30), size: clean(i.size, 20), qty: Math.min(99, Math.max(1, +i.qty || 1)), price: Math.max(0, +i.price || 0), img: clean(i.img, 300) })),
        subtotal: +o.subtotal || 0, discount: +o.discount || 0, total: +o.total || 0,
      }
      const list = (await getJSON('nox:orders', [])) || []
      await setJSON('nox:orders', [order, ...list].slice(0, 1000))
      return send(res, 200, { ok: true, id: order.id })
    }
    if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
    if (req.method === 'GET') return send(res, 200, { configured: true, orders: (await getJSON('nox:orders', [])) || [] })
    if (req.method === 'PATCH') {
      const { id, status } = body(req)
      const list = (await getJSON('nox:orders', [])) || []
      await setJSON('nox:orders', list.map((o) => (o.id === id ? { ...o, status: clean(status, 20) } : o)))
      return send(res, 200, { ok: true })
    }
    if (req.method === 'DELETE') {
      const { id } = body(req)
      const list = (await getJSON('nox:orders', [])) || []
      await setJSON('nox:orders', list.filter((o) => o.id !== id))
      return send(res, 200, { ok: true })
    }
    return send(res, 405, { error: 'Method not allowed' })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
