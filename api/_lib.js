// Shared helpers for the NOX admin API (Vercel serverless functions).
// Storage is a Redis-compatible REST store: Vercel KV / Upstash Redis.
// Set KV_REST_API_URL + KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL/TOKEN). See README.
import crypto from 'node:crypto'

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || ''
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ''
export const configured = () => !!(URL_ && TOKEN)

export async function kv(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(cmd) })
  const j = await r.json()
  if (j.error) throw new Error(j.error)
  return j.result
}
export async function kvPipe(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify(cmds) })
  const j = await r.json()
  return j.map((x) => x.result)
}
export const getJSON = async (k, d = null) => {
  const v = await kv(['GET', k])
  try {
    return v ? JSON.parse(v) : d
  } catch {
    return d
  }
}
export const setJSON = (k, v) => kv(['SET', k, JSON.stringify(v)])

// ── auth ──
const DEFAULT_USER = process.env.ADMIN_USER || 'MyAdminNox'
const DEFAULT_PASS = process.env.ADMIN_PASS || 'mwangi25'
const SECRET = process.env.ADMIN_SECRET || crypto.createHash('sha256').update('nox|' + TOKEN + '|' + DEFAULT_USER).digest('hex')
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex')
const safeEq = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b))
  return A.length === B.length && crypto.timingSafeEqual(A, B)
}
export async function checkLogin(user, pass) {
  const rec = await getJSON('nox:auth')
  if (rec) return safeEq(user, rec.user) && safeEq(hashPw(String(pass), rec.salt), rec.hash)
  return safeEq(user, DEFAULT_USER) && safeEq(pass, DEFAULT_PASS)
}
export async function saveLogin(user, pass) {
  const salt = crypto.randomBytes(16).toString('hex')
  await setJSON('nox:auth', { user, salt, hash: hashPw(String(pass), salt) })
}
export const isDefaultLogin = async () => !(await getJSON('nox:auth'))
export function signToken(user, hours = 12) {
  const payload = Buffer.from(JSON.stringify({ u: user, e: Date.now() + hours * 3600e3 })).toString('base64url')
  return payload + '.' + crypto.createHmac('sha256', SECRET).update(payload).digest('base64url')
}
export function verifyToken(req) {
  const h = req.headers.authorization || ''
  const t = h.startsWith('Bearer ') ? h.slice(7) : ''
  const [p, s] = t.split('.')
  if (!p || !s) return null
  const good = crypto.createHmac('sha256', SECRET).update(p).digest('base64url')
  if (!safeEq(s, good)) return null
  try {
    const d = JSON.parse(Buffer.from(p, 'base64url').toString())
    return d.e > Date.now() ? d : null
  } catch {
    return null
  }
}
export const body = (req) => (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {})
export const send = (res, code, obj) => {
  res.statusCode = code
  res.setHeader('content-type', 'application/json')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(obj))
}
// naive login throttle (per warm instance) to slow down guessing
const tries = new Map()
export function throttled(ip) {
  const now = Date.now()
  const t = (tries.get(ip) || []).filter((x) => now - x < 60000)
  tries.set(ip, t)
  return t.length >= 8
}
export const noteTry = (ip) => tries.set(ip, [...(tries.get(ip) || []), Date.now()])
