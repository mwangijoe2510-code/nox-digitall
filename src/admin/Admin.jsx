import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './admin.css'
import { SECTIONS, state as cs, useContentVersion, schedulePublish, isModified } from '../lib/content.js'
import { login, logout, sessionValid, adminUser, isLocalToken, getToken } from './adminApi.js'
import Dashboard from './Dashboard.jsx'
import { Collection, Orders, Visual, Texts, Theme, Media, Settings } from './Views.jsx'
import { Journal, Requests } from './Manage.jsx'
import { loadRequests, loadOrders } from './adminApi.js'
import { registry } from '../lib/content.js'

const GROUPS = ['Shop', 'Website', 'Pricing', 'Settings']

function Login({ onDone }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    try { onDone(await login(u.trim(), p)) } catch (x) { setErr(x.message || 'Could not sign in') }
    setBusy(false)
  }
  return (
    <div data-no-patch className="ad-login">
      <form className="ad-login-card" onSubmit={go}>
        <div className="ad-logo"><span>N</span><b>NOX</b><i>admin</i></div>
        <h1>Welcome back</h1>
        <p>Sign in to manage the website, shop and orders.</p>
        <label>Username<input className="ad-in" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" autoFocus /></label>
        <label>Password<div className="ad-pw"><input className="ad-in" type={show ? 'text' : 'password'} value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /><button type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></label>
        {err ? <p className="ad-err">{err}</p> : null}
        <button className="ad-btn big" disabled={busy || !u || !p}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="ad-back">← Back to website</Link>
      </form>
    </div>
  )
}

function Palette({ close, go }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const items = [
    ['Dashboard', '/admin'], ['Edit visually', '/admin/visual'], ['Orders', '/admin/orders'], ['Requests inbox', '/admin/requests'], ['Journal: manage articles', '/admin/journal'], ['Journal: write new article', '/admin/journal'],
    ['Text & picture edits', '/admin/texts'], ['Colours & theme', '/admin/theme'], ['Pictures', '/admin/media'], ['Settings & login', '/admin/settings'],
    ...SECTIONS.filter((s) => s.key !== 'posts').map((s) => [s.label, '/admin/c/' + s.key, s.group]),
  ]
  const list = items.filter((x) => x[0].toLowerCase().includes(q.toLowerCase())).slice(0, 12)
  useEffect(() => { setI(0) }, [q])
  return (
    <div className="ad-pal" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div>
        <input autoFocus placeholder="Jump to… (orders, journal, pricing, colours)" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(list.length - 1, v + 1)) } else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)) } else if (e.key === 'Enter' && list[i]) go(list[i][1]) }} />
        <ul>{list.map((x, n) => <li key={x[0]} className={n === i ? 'on' : ''}><button onMouseEnter={() => setI(n)} onClick={() => go(x[1])}><span>{x[0]}</span><small>{x[2] || 'page'}</small></button></li>)}{list.length === 0 ? <li><button disabled>No match</button></li> : null}</ul>
      </div>
    </div>
  )
}

export default function Admin() {
  const [authed, setAuthed] = useState(sessionValid())
  const [notice, setNotice] = useState(null)
  const ver = useContentVersion()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [menu, setMenu] = useState(false)
  const [open, setOpen] = useState({ Shop: true, Website: true })
  const [mode, setModeState] = useState(() => { try { return localStorage.getItem('nox-mode') === 'night' ? 'night' : 'day' } catch { return 'day' } })
  const [counts, setCounts] = useState({ req: 0, ord: 0 })
  const [pal, setPal] = useState(false)
  const [save, setSave] = useState('')
  const first = useRef(true)
  const html = document.documentElement

  useEffect(() => {
    html.dataset.mode = mode
    try { localStorage.setItem('nox-mode', mode) } catch { /* ignore */ }
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', mode === 'night' ? '#0e0d14' : '#2a1f4d')
  }, [mode])
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal((v) => !v) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])
  useEffect(() => {
    if (!authed) return
    const live = cs.mode === 'remote'
    Promise.all([loadRequests(live), loadOrders(live)]).then(([r, o]) => setCounts({ req: r.items.filter((x) => x.status === 'new').length, ord: o.orders.filter((x) => x.status === 'new').length })).catch(() => {})
  }, [authed, pathname])
  useEffect(() => {
    document.title = 'NOX Admin'
    html.classList.add('is-admin')
    return () => html.classList.remove('is-admin')
  }, [])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (!authed) return
    if (cs.mode === 'remote' && !isLocalToken()) {
      setSave('saving')
      schedulePublish((e) => setSave(e ? 'error:' + e : 'live'))
    } else setSave('local')
  }, [ver])
  useEffect(() => { setMenu(false) }, [pathname])
  useEffect(() => {
    if (authed && !isLocalToken()) fetch('/api/auth', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + getToken() }, body: JSON.stringify({ action: 'status' }) }).then((r) => { if (r.status === 401) { logout(); setAuthed(false) } }).catch(() => {})
  }, [authed])

  if (!authed) return <Login onDone={(r) => { setAuthed(true); setNotice(r.defaultLogin ? 'You are using the default login. Change it in Settings.' : null) }} />

  const parts = pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean)
  const view = parts[0] || 'dashboard'
  let body
  if (view === 'dashboard') body = <Dashboard />
  else if (view === 'visual') body = <Visual />
  else if (view === 'orders') body = <Orders />
  else if (view === 'requests') body = <Requests />
  else if (view === 'journal') body = <Journal />
  else if (view === 'texts') body = <Texts />
  else if (view === 'theme') body = <Theme />
  else if (view === 'media') body = <Media />
  else if (view === 'settings') body = <Settings />
  else if (view === 'c') body = <Collection key={parts[1]} k={parts[1]} />
  else body = <Dashboard />

  const link = (to, label, ico, extra) => {
    const active = pathname === to || (to !== '/admin' && pathname.startsWith(to + '/'))
    return <Link key={to} to={to} className={'ad-nav' + (active ? ' on' : '')}><span className="ad-ico">{ico}</span><span>{label}</span>{extra}</Link>
  }
  const saveTxt = save === 'saving' ? 'Publishing…' : save === 'live' ? 'Live ✓' : save.startsWith('error') ? 'Not published' : save === 'local' ? 'Saved in this browser' : cs.mode === 'remote' ? 'Live storage on' : 'Local mode'

  return (
    <div data-no-patch className="ad-app">
      <div className={'ad-scrim' + (menu ? ' on' : '')} onClick={() => setMenu(false)} />
      <aside className={'ad-side' + (menu ? ' open' : '')}>
        <div className="ad-logo"><span>N</span><b>NOX</b><i>admin</i></div>
        <div className="ad-navlist">
          {link('/admin', 'Dashboard', '◧')}
          {link('/admin/visual', 'Edit visually', '✎')}
          {link('/admin/orders', 'Orders', '▤', counts.ord ? <em className="ad-dot n">{counts.ord}</em> : null)}
          {link('/admin/requests', 'Requests', '✉', counts.req ? <em className="ad-dot n">{counts.req}</em> : null)}
          {link('/admin/journal', 'Journal', '✦', <em className="ad-dot n" style={{ background: 'rgba(255,243,226,.16)', color: 'inherit' }}>{registry.posts.length}</em>)}
          {GROUPS.map((g) => (
            <div className="ad-grp" key={g}>
              <button className={'ad-nav grp' + (open[g] ? ' open' : '')} onClick={() => setOpen({ ...open, [g]: !open[g] })}><span className="ad-ico">{open[g] ? '▾' : '▸'}</span><span>{g === 'Settings' ? 'Brand & settings' : g}</span></button>
              {open[g] ? <div className="ad-sub">{SECTIONS.filter((s) => s.group === g && s.key !== 'posts').map((s) => link('/admin/c/' + s.key, s.label, '•', isModified(s.key) ? <em className="ad-dot" title="Edited" /> : null))}</div> : null}
            </div>
          ))}
          {link('/admin/texts', 'Text & picture edits', '¶')}
          {link('/admin/theme', 'Colours & theme', '◐')}
          {link('/admin/media', 'Pictures', '▣')}
          {link('/admin/settings', 'Settings & login', '⚙')}
        </div>
        <button className="ad-logout" onClick={() => { logout(); setAuthed(false); nav('/admin') }}>⏻ Log out</button>
      </aside>
      <main className="ad-main">
        <header className="ad-top">
          <button className="ad-burger" onClick={() => setMenu(true)} aria-label="Menu">☰</button>
          <div className={'ad-save ' + (save.startsWith('error') ? 'err' : save === 'live' ? 'ok' : '')} title={save.startsWith('error') ? save.slice(6) : ''}><i />{saveTxt}</div>
          <div className="ad-top-r">
            <button className="ad-btn sm ghost" onClick={() => setPal(true)} title="Search and jump (Ctrl+K)">⌕<span className="ad-kbd lbl-k"> Ctrl K</span></button>
            <button className="ad-btn sm ghost" onClick={() => setModeState(mode === 'night' ? 'day' : 'night')} title="Switch day / night, same as the website" aria-label="Toggle day and night">{mode === 'night' ? '☀' : '☾'}<span className="lbl">{mode === 'night' ? ' Day' : ' Night'}</span></button>
            <a className="ad-btn sm" href="/" target="_blank" rel="noreferrer">↗<span className="lbl"> View site</span></a>
            <span className="ad-user">{adminUser() || 'Admin'}</span>
          </div>
        </header>
        {notice ? <div className="ad-banner top">{notice} <Link to="/admin/settings">Open settings</Link> <button onClick={() => setNotice(null)}>✕</button></div> : null}
        <div className="ad-body" key={pathname}>{body}</div>
      </main>
      {pal ? <Palette close={() => setPal(false)} go={(to) => { setPal(false); nav(to) }} /> : null}
    </div>
  )
}
