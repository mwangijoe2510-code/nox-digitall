import { ls as lsRaw, ss as ssRaw } from '../lib/store.js'
// Admin auth, uploads and orders. Works in two modes:
//  • live   – the /api functions + Redis/KV are connected: real server login, shared publishing
//  • local  – no API: credentials are checked in this browser only (UI gate, not real security)
const AUTH_KEY = 'nox-admin-auth'
const DEFAULT_USER = 'MyAdminNox'
const DEFAULT_PASS = 'mwangi25'
const enc = new TextEncoder()
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
async function sha(s) {
  if (crypto?.subtle) return hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))
  let h = 5381
  for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0
  return 'x' + h
}
const ss = {
  get: (k) => { try { return ssRaw.getItem(k) || '' } catch { return '' } },
  set: (k, v) => { try { ssRaw.setItem(k, v) } catch { /* ignore */ } },
  del: (k) => { try { ssRaw.removeItem(k) } catch { /* ignore */ } },
}
const ls = {
  get: (k) => { try { return JSON.parse(lsRaw.getItem(k) || 'null') } catch { return null } },
  set: (k, v) => { try { lsRaw.setItem(k, JSON.stringify(v)); return true } catch { return false } },
}

export const getToken = () => ss.get('nox-admin-token')
export const isLocalToken = (t = getToken()) => t.startsWith('local:')
export function sessionValid() {
  const t = getToken()
  if (!t) return false
  if (isLocalToken(t)) return Date.now() - +t.slice(6) < 12 * 3600e3
  return true
}
export const logout = () => { ss.del('nox-admin-token'); ss.del('nox-admin-user') }
export const adminUser = () => ss.get('nox-admin-user')

async function post(path, data, token) {
  const r = await fetch(path, { method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(data) })
  const ct = r.headers.get('content-type') || ''
  if (!ct.includes('json')) return { unavailable: true }
  return { status: r.status, ...(await r.json()) }
}

async function localCreds() {
  const rec = ls.get(AUTH_KEY)
  return rec || { user: DEFAULT_USER, salt: '', hash: await sha(DEFAULT_PASS), isDefault: true }
}

export async function login(username, password) {
  try {
    const j = await post('/api/auth', { action: 'login', username, password })
    if (!j.unavailable && j.configured !== false) {
      if (j.token) { ss.set('nox-admin-token', j.token); ss.set('nox-admin-user', username); return { mode: 'live', defaultLogin: !!j.defaultLogin } }
      throw new Error(j.error || 'Could not sign in')
    }
  } catch (e) {
    if (e.message && !/fetch|network|Failed/i.test(e.message)) throw e
  }
  const c = await localCreds()
  const ok = username === c.user && (await sha((c.salt || '') + password)) === c.hash
  if (!ok) throw new Error('Wrong username or password')
  ss.set('nox-admin-token', 'local:' + Date.now()); ss.set('nox-admin-user', username)
  return { mode: 'local', defaultLogin: !!c.isDefault }
}

export async function changeLogin({ currentUser, currentPassword, newUser, newPassword }) {
  if (newUser.trim().length < 3 || newPassword.length < 6) throw new Error('Username needs 3+ characters and password 6+')
  if (!isLocalToken()) {
    const j = await post('/api/auth', { action: 'change', currentUser, currentPassword, newUser: newUser.trim(), newPassword }, getToken())
    if (j.error) throw new Error(j.error)
    if (j.token) { ss.set('nox-admin-token', j.token); ss.set('nox-admin-user', newUser.trim()) }
    return
  }
  const c = await localCreds()
  if (currentUser !== c.user || (await sha((c.salt || '') + currentPassword)) !== c.hash) throw new Error('Current username or password is wrong')
  const salt = Math.random().toString(36).slice(2)
  if (!ls.set(AUTH_KEY, { user: newUser.trim(), salt, hash: await sha(salt + newPassword) })) throw new Error('Could not save in this browser')
  ss.set('nox-admin-user', newUser.trim())
}

// ── images: compress in the browser, then upload (live) or inline (local) ──
export function compress(file, max = 1200, limit = 600000) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      let dim = max, q = 0.82, out = ''
      for (let i = 0; i < 8; i++) {
        const s = Math.min(1, dim / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        out = c.toDataURL('image/webp', q)
        if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q)
        if (out.length <= limit) break
        q -= 0.1; dim = Math.round(dim * 0.85)
      }
      URL.revokeObjectURL(url)
      resolve(out)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not an image')) }
    img.src = url
  })
}
export async function uploadImage(file) {
  const dataUrl = await compress(file)
  if (!isLocalToken()) {
    const j = await post('/api/media', { dataUrl }, getToken())
    if (j.url) { const lib = ls.get('nox-media') || []; ls.set('nox-media', [{ url: j.url, name: file.name, at: Date.now() }, ...lib].slice(0, 300)); return { url: j.url, live: true } }
    if (j.error) throw new Error(j.error)
  }
  return { url: dataUrl, live: false }
}
export const mediaLibrary = () => ls.get('nox-media') || []
export function forgetMedia(url) { ls.set('nox-media', mediaLibrary().filter((m) => m.url !== url)) }
export async function deleteMedia(url) {
  const id = new URL(url, location.origin).searchParams.get('id')
  if (id && !isLocalToken()) await fetch('/api/media', { method: 'DELETE', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + getToken() }, body: JSON.stringify({ id }) })
  forgetMedia(url)
}

// ── orders ──
export async function loadOrders(live) {
  const local = ls.get('nox-orders-local') || []
  if (!live || isLocalToken()) return { orders: local, source: 'this browser' }
  try {
    const r = await fetch('/api/orders', { headers: { authorization: 'Bearer ' + getToken() }, cache: 'no-store' })
    const j = await r.json()
    if (r.ok && j.configured !== false) return { orders: j.orders || [], source: 'live store' }
  } catch { /* fall through */ }
  return { orders: local, source: 'this browser' }
}
export async function setOrderStatus(id, status, live) {
  const local = ls.get('nox-orders-local') || []
  ls.set('nox-orders-local', local.map((o) => (o.id === id ? { ...o, status } : o)))
  if (live && !isLocalToken()) await fetch('/api/orders', { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + getToken() }, body: JSON.stringify({ id, status }) })
}
export async function deleteOrder(id, live) {
  const local = ls.get('nox-orders-local') || []
  ls.set('nox-orders-local', local.filter((o) => o.id !== id))
  if (live && !isLocalToken()) await fetch('/api/orders', { method: 'DELETE', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + getToken() }, body: JSON.stringify({ id }) })
}
export async function loadViews() {
  if (isLocalToken()) return null
  try {
    const r = await fetch('/api/track', { headers: { authorization: 'Bearer ' + getToken() }, cache: 'no-store' })
    const j = await r.json()
    return r.ok && j.days ? j.days : null
  } catch { return null }
}

// ── requests (enquiries, quotes, audits) ──
const authH = () => ({ 'content-type': 'application/json', authorization: 'Bearer ' + getToken() })
export async function loadRequests(live) {
  const local = (ls.get('nox-requests-local') || []).filter((r) => r.kind !== 'order')
  if (!live || isLocalToken()) return { items: local, source: 'this browser' }
  try {
    const r = await fetch('/api/requests', { headers: authH(), cache: 'no-store' })
    const j = await r.json()
    if (r.ok && j.configured !== false) {
      const seen = new Set((j.requests || []).map((x) => x.id))
      return { items: [...(j.requests || []), ...local.filter((x) => !seen.has(x.id))].sort((a, b) => b.createdAt - a.createdAt), source: 'live store' }
    }
  } catch { /* fall through */ }
  return { items: local, source: 'this browser' }
}
export async function setRequestStatus(id, status, live) {
  ls.set('nox-requests-local', (ls.get('nox-requests-local') || []).map((o) => (o.id === id ? { ...o, status } : o)))
  if (live && !isLocalToken()) await fetch('/api/requests', { method: 'PATCH', headers: authH(), body: JSON.stringify({ id, status }) })
}
export async function deleteRequest(id, live) {
  ls.set('nox-requests-local', (ls.get('nox-requests-local') || []).filter((o) => o.id !== id))
  if (live && !isLocalToken()) await fetch('/api/requests', { method: 'DELETE', headers: authH(), body: JSON.stringify({ id }) })
}
export async function mailStatus() {
  if (isLocalToken()) return null
  try { const r = await fetch('/api/send', { headers: authH(), cache: 'no-store' }); return r.ok ? await r.json() : null } catch { return null }
}
export async function sendTestEmail() {
  const r = await fetch('/api/send', { method: 'POST', headers: authH(), body: JSON.stringify({ action: 'test' }) })
  return r.json().catch(() => ({ error: 'No response' }))
}
export function downloadCsv(name, rows) {
  const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ') + '"'
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
