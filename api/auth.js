import { configured, checkLogin, saveLogin, signToken, verifyToken, isDefaultLogin, body, send, throttled, noteTry } from './_lib.js'
export default async function handler(req, res) {
  if (!configured()) return send(res, 200, { configured: false })
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' })
  try {
    const b = body(req)
    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'x'
    if (b.action === 'login') {
      if (throttled(ip)) return send(res, 429, { error: 'Too many attempts. Wait a minute.' })
      noteTry(ip)
      if (!(await checkLogin(String(b.username || ''), String(b.password || '')))) return send(res, 401, { error: 'Wrong username or password' })
      return send(res, 200, { token: signToken(b.username), defaultLogin: await isDefaultLogin() })
    }
    if (b.action === 'status') {
      const t = verifyToken(req)
      return send(res, t ? 200 : 401, { ok: !!t, defaultLogin: t ? await isDefaultLogin() : undefined })
    }
    if (b.action === 'change') {
      if (!verifyToken(req)) return send(res, 401, { error: 'Not signed in' })
      if (!(await checkLogin(String(b.currentUser || ''), String(b.currentPassword || '')))) return send(res, 403, { error: 'Current username or password is wrong' })
      const u = String(b.newUser || '').trim(), p = String(b.newPassword || '')
      if (u.length < 3 || p.length < 6) return send(res, 400, { error: 'Username needs 3+ characters and password 6+' })
      await saveLogin(u, p)
      return send(res, 200, { ok: true, token: signToken(u) })
    }
    return send(res, 400, { error: 'Unknown action' })
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) })
  }
}
