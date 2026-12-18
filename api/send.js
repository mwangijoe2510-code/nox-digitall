// Receives a finished order / quote / enquiry (with its PDF + Word files), emails it to NOX Digital and keeps a copy for the admin inbox.
// Email goes out through Resend (https://resend.com). Set RESEND_API_KEY (+ MAIL_FROM, MAIL_TO) in Vercel.
import { configured, getJSON, setJSON, verifyToken, body, send } from './_lib.js'

const KEY = process.env.RESEND_API_KEY || ''
const FROM = process.env.MAIL_FROM || 'NOX Digital <onboarding@resend.dev>'
const KINDS = ['order', 'enquiry', 'quote', 'audit']
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const hits = new Map()
const limited = (ip) => {
  const now = Date.now(), t = (hits.get(ip) || []).filter((x) => now - x < 60000)
  hits.set(ip, t)
  if (t.length >= 6) return true
  t.push(now)
  return false
}

async function recipient() {
  if (process.env.MAIL_TO) return process.env.MAIL_TO
  try {
    if (configured()) {
      const c = await getJSON('nox:content')
      const e = c?.collections?.brand?.email
      if (e && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return e
    }
  } catch { /* use default */ }
  return 'info@noxdigital.co.ke'
}

function html(spec, title) {
  const row = (a, b) => `<tr><td style="padding:7px 12px;color:#70688a;font-size:13px;width:34%;border-bottom:1px solid #eee3d2">${esc(a)}</td><td style="padding:7px 12px;color:#2a1f4d;font-size:14px;font-weight:600;border-bottom:1px solid #eee3d2">${esc(b)}</td></tr>`
  const c = spec.customer || {}
  const rows = [['Name', c.name], ['Phone', c.phone], ['Email', c.email], ['Location', c.location], ...(spec.meta || [])].filter(([, v]) => v).map(([a, b]) => row(a, b)).join('')
  const sec = (spec.sections || []).map((s) => `<h3 style="margin:22px 0 6px;color:#2a1f4d;font-size:15px">${esc(s.heading)}</h3><table width="100%" cellspacing="0">${(s.rows || []).filter(([, v]) => v).map(([a, b]) => row(a, b)).join('')}</table>`).join('')
  const items = spec.table?.rows?.length ? `<h3 style="margin:22px 0 6px;color:#2a1f4d;font-size:15px">Items</h3><table width="100%" cellspacing="0">${spec.table.rows.map((r) => row(r.slice(0, -1).join('  ×  '), r[r.length - 1])).join('')}</table>` : ''
  const tot = (spec.totals || []).map(([a, b, s]) => `<p style="margin:4px 0;text-align:right;color:#2a1f4d;font-size:${s ? 18 : 14}px;${s ? 'font-weight:800' : ''}">${esc(a)}: ${esc(b)}</p>`).join('')
  return `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:620px;margin:0 auto;background:#fff;border:1px solid #eee3d2;border-radius:14px;overflow:hidden"><div style="background:#2a1f4d;padding:22px 26px"><div style="font-size:30px;font-weight:800;letter-spacing:-1px;color:#fff;line-height:1">NOX</div><div style="font-size:10px;letter-spacing:6px;color:#f5a524;margin-top:4px">DIGITAL</div><div style="margin-top:14px;color:#ebe2fa;font-size:13px">${esc(title)} · ${esc(spec.ref)}</div></div><div style="height:4px;background:#f5a524"></div><div style="padding:22px 26px"><p style="margin:0 0 12px;color:#2a1f4d;font-size:15px">A new <b>${esc(title.toLowerCase())}</b> has arrived from the website. The PDF and Word copies are attached.</p><table width="100%" cellspacing="0" style="background:#fbf7f0;border-radius:8px">${rows}</table>${sec}${items}<div style="margin-top:14px">${tot}</div>${spec.notes ? `<div style="margin-top:18px;background:#fff3e2;border:1px solid #f5a524;border-radius:8px;padding:12px 14px;color:#2a1f4d;font-size:13px"><b>Notes</b><br>${esc(spec.notes)}</div>` : ''}</div><div style="background:#fbf7f0;padding:14px 26px;color:#70688a;font-size:12px">Sent automatically by the NOX Digital website.</div></div>`
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET' || (req.method === 'POST' && body(req).action === 'test')) {
      if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
      const to = await recipient()
      if (req.method === 'GET') return send(res, 200, { emailConfigured: !!KEY, to, from: FROM, storage: configured() })
      if (!KEY) return send(res, 200, { ok: false, error: 'Email is not set up yet (add RESEND_API_KEY).' })
      const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: FROM, to: [to], subject: 'NOX Digital: test email', html: '<p>Your website can email orders and requests. 🎉</p>' }) })
      const j = await r.json().catch(() => ({}))
      return send(res, 200, { ok: r.ok, to, error: r.ok ? undefined : j.message || 'Email provider refused the message' })
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' })
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'x'
    if (limited(ip)) return send(res, 429, { error: 'Too many requests, please wait a minute.' })
    const b = body(req)
    const spec = b.spec
    if (!KINDS.includes(spec?.kind) || !spec.ref || typeof spec.ref !== 'string' || spec.ref.length > 40) return send(res, 400, { error: 'Bad request' })
    const att = (Array.isArray(b.attachments) ? b.attachments : []).slice(0, 2).filter((a) => /^[\w .()-]{3,90}\.(pdf|docx)$/i.test(a?.filename || '') && typeof a.content === 'string' && a.content.length < 1_800_000)
    const title = { order: 'Order form', enquiry: 'Project enquiry', quote: 'Quotation request', audit: 'Website audit request' }[spec.kind]
    const clean = { ...spec, customer: spec.customer || {}, meta: (spec.meta || []).slice(0, 20), sections: (spec.sections || []).slice(0, 12), totals: (spec.totals || []).slice(0, 8) }
    if (JSON.stringify(clean).length > 60000) return send(res, 413, { error: 'Too large' })

    let stored = false, emailed = false, error
    if (configured() && spec.kind !== 'order') {
      const list = (await getJSON('nox:requests', [])) || []
      await setJSON('nox:requests', [{ id: spec.ref, kind: spec.kind, createdAt: Date.now(), status: 'new', spec: clean }, ...list.filter((x) => x.id !== spec.ref)].slice(0, 800))
      stored = true
    }
    if (KEY) {
      const to = await recipient()
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { authorization: `Bearer ${KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: FROM, to: [to], reply_to: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(spec.customer?.email || '') ? spec.customer.email : undefined, subject: `${title}: ${spec.customer?.name || 'New customer'} (${spec.ref})`, html: html(clean, title), attachments: att.map((a) => ({ filename: a.filename, content: a.content })) }),
      })
      emailed = r.ok
      if (!r.ok) error = ((await r.json().catch(() => ({}))).message) || 'Email provider refused the message'
    } else error = 'Email is not set up on the server yet'
    return send(res, 200, { ok: true, emailed, stored, error })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
