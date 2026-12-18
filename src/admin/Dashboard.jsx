import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { products, services, projects, posts } from './reg.js'
import { loadOrders, loadViews, loadRequests, mailStatus } from './adminApi.js'
import { registry } from '../lib/content.js'
import { state as cs } from '../lib/content.js'

const kes = (n) => 'KES ' + Math.round(n).toLocaleString('en-KE')
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function sample() {
  const names = ['Wanjiru K.', 'Brian O.', 'Faith C.', 'Kevin M.', 'Aisha H.', 'Peter N.', 'Mercy W.', 'Dennis K.']
  const st = ['delivered', 'delivered', 'paid', 'confirmed', 'new', 'delivered', 'new', 'cancelled']
  const ps = products.length ? products : [{ slug: 'x', name: 'NOX Hoodie', price: 4200, colors: [{ images: [] }] }]
  const out = []
  for (let i = 0; i < 26; i++) {
    const p = ps[i % ps.length]
    const q = 1 + (i % 3)
    out.push({ id: 'SAMPLE-' + (100 + i), createdAt: Date.now() - i * 5.3 * 864e5, status: st[i % st.length], name: names[i % names.length], phone: '0700 000 000', items: [{ slug: p.slug, name: p.name, qty: q, price: p.price, size: 'L', colorLabel: 'Black' }], total: p.price * q })
  }
  return out
}

export function Gauge({ pct, label, sub }) {
  const N = 28
  const on = Math.round((pct / 100) * N)
  return (
    <div className="ad-gauge">
      <svg viewBox="0 0 200 120" aria-hidden>
        {Array.from({ length: N }, (_, i) => {
          const a = Math.PI * (1 + i / (N - 1))
          const x1 = 100 + Math.cos(a) * 66, y1 = 105 + Math.sin(a) * 66
          const x2 = 100 + Math.cos(a) * 90, y2 = 105 + Math.sin(a) * 90
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={i < on ? 'on' : ''} strokeWidth="6" strokeLinecap="round" style={{ transitionDelay: i * 18 + 'ms' }} />
        })}
      </svg>
      <div className="ad-gauge-n"><b>{Math.round(pct)}%</b><span>{label}</span></div>
      <p className="tiny">{sub}</p>
    </div>
  )
}

export function Bars3D({ data }) {
  const max = Math.max(1, ...data.map((d) => d.v))
  return (
    <div className="ad-bars">
      {data.map((d, i) => (
        <div className="ad-bar" key={d.k} style={{ '--h': Math.max(4, (d.v / max) * 100) + '%', '--d': i * 70 + 'ms' }}>
          <em>{d.v ? d.label : ''}</em>
          <div className="ad-bar-col"><i className="f" /><i className="s" /><i className="t" /></div>
          <span>{d.k}</span>
        </div>
      ))}
    </div>
  )
}

export function DigitalClock() {
  const [n, setN] = useState(new Date())
  useEffect(() => { const t = setInterval(() => setN(new Date()), 1000); return () => clearInterval(t) }, [])
  const p = (x) => String(x).padStart(2, '0')
  return (
    <div className="ad-clock">
      <div className="ad-clock-t"><b>{p(n.getHours())}</b><i>:</i><b>{p(n.getMinutes())}</b><i>:</i><b className="sec">{p(n.getSeconds())}</b></div>
      <span>{n.toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
    </div>
  )
}

export default function Dashboard() {
  const [real, setReal] = useState({ orders: [], source: '' })
  const [useSample, setUseSample] = useState(false)
  const [views, setViews] = useState(null)
  const [reqs, setReqs] = useState([])
  const [mail, setMail] = useState(undefined)
  const live = cs.mode === 'remote'
  useEffect(() => { loadOrders(live).then(setReal); loadViews().then(setViews); loadRequests(live).then((r) => setReqs(r.items)); mailStatus().then(setMail) }, [live])
  const orders = useSample ? sample() : real.orders
  const valid = orders.filter((o) => o.status !== 'cancelled')
  const revenue = valid.reduce((s, o) => s + (o.total || 0), 0)
  const delivered = orders.filter((o) => o.status === 'delivered').length
  const monthly = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      const v = valid.filter((o) => { const x = new Date(o.createdAt); return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear() }).reduce((s, o) => s + (o.total || 0), 0)
      return { k: MONTHS[d.getMonth()], v, label: v >= 1000 ? Math.round(v / 1000) + 'k' : v }
    })
  }, [valid.length, useSample])
  const top = useMemo(() => {
    const m = {}
    valid.forEach((o) => o.items.forEach((i) => { m[i.name] = (m[i.name] || 0) + i.qty }))
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [valid.length, useSample])
  const viewTotal = views ? views.reduce((s, d) => s + d.total, 0) : null

  const hr = new Date().getHours()
  const brand = registry.brand || {}
  const draftPosts = (registry.posts || []).filter((p) => p.draft).length
  const checks = [
    [!!brand.phone, 'Phone number is set', '/admin/c/brand', 'Add your phone number'],
    [!!brand.email, 'Notification email is set', '/admin/settings', 'Set the email that receives requests'],
    [live, 'Live storage connected (edits reach every visitor)', '/admin/settings', 'Connect storage so edits publish for everyone'],
    [mail?.emailConfigured, 'Email sending is on (PDF and Word attached)', '/admin/settings', 'Set up email sending'],
    [!draftPosts, draftPosts ? `${draftPosts} journal draft${draftPosts > 1 ? 's' : ''} waiting` : 'No journal drafts waiting', '/admin/journal', 'Review your drafts'],
  ]
  const todo = checks.filter((c) => !c[0]).length
  const newReq = reqs.filter((r) => r.status === 'new').length
  return (
    <div className="ad-page">
      <div className="ad-greet">
        <div><h2>{hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'}, NOX team ✦</h2><p>{newReq ? `${newReq} new request${newReq > 1 ? 's' : ''}` : 'No new requests'} · {orders.filter((o) => o.status === 'new').length} new order(s) · {todo ? `${todo} thing${todo > 1 ? 's' : ''} to finish below` : 'everything is set up'}</p></div>
        <div className="ad-row-btns"><Link className="ad-btn" to="/admin/journal">✦ Write an article</Link><Link className="ad-btn ghost" to="/admin/requests">Open inbox</Link></div>
      </div>
      <div className="ad-page-h">
        <div><h1>Dashboard</h1><p>How NOX Digital is doing, at a glance.</p></div>
        <label className="ad-check"><input type="checkbox" checked={useSample} onChange={(e) => setUseSample(e.target.checked)} /> Preview with <b>SAMPLE</b> data</label>
      </div>
      {useSample ? <div className="ad-banner">Showing made-up sample orders so you can see how this page looks. Switch it off to see your real numbers.</div> : null}
      <div className="ad-stats">
        <div className="ad-stat"><span>Revenue</span><b>{kes(revenue)}</b><i>from {valid.length} orders</i></div>
        <div className="ad-stat"><span>Requests</span><b>{reqs.length}</b><i>{newReq} new · enquiries, quotes, audits</i></div>
        <div className="ad-stat"><span>Orders</span><b>{orders.length}</b><i>{orders.filter((o) => o.status === 'new').length} new</i></div>
        <div className="ad-stat"><span>Products</span><b>{products.length}</b><i>{products.filter((p) => p.inStock === false).length} out of stock</i></div>
        <div className="ad-stat"><span>Services · Projects</span><b>{services.length} · {projects.length}</b><i>{posts.length} journal posts</i></div>
        {viewTotal !== null ? <div className="ad-stat"><span>Visits (30 days)</span><b>{viewTotal.toLocaleString()}</b><i>live tracking on</i></div> : null}
      </div>
      <div className="ad-grid2">
        <section className="ad-card wide"><h3>Revenue by month</h3><Bars3D data={monthly} /></section>
        <section className="ad-card"><h3>Orders delivered</h3><Gauge pct={orders.length ? (delivered / orders.length) * 100 : 0} label="delivered" sub={`${delivered} of ${orders.length} orders`} /></section>
        <section className="ad-card"><h3>Now</h3><DigitalClock /></section>
        <section className="ad-card"><h3>Setup checklist</h3>
          <ul className="ad-check-list">{checks.map(([ok, t, to, act]) => <li key={t} className={ok ? 'ok' : 'todo'}><i>{ok ? '✓' : '!'}</i><span>{t}{ok ? '' : <> · <Link to={to}>{act}</Link></>}</span></li>)}</ul>
        </section>
        <section className="ad-card"><h3>Top sellers</h3>
          {top.length ? <ol className="ad-topsell">{top.map(([n, q]) => <li key={n}><span>{n}</span><b>{q} sold</b></li>)}</ol> : <p className="ad-empty">No sales yet. Orders appear here when customers check out.</p>}
        </section>
        <section className="ad-card wide"><h3>Latest orders</h3>
          {orders.length ? (
            <div className="ad-table"><table><tbody>
              {orders.slice(0, 6).map((o) => <tr key={o.id}><td><b>{o.id}</b></td><td>{o.name || 'Customer'}</td><td>{o.items.reduce((s, i) => s + i.qty, 0)} items</td><td>{kes(o.total)}</td><td><span className={'ad-pill ' + o.status}>{o.status}</span></td></tr>)}
            </tbody></table></div>
          ) : <p className="ad-empty">No orders yet. {live ? '' : 'Without live storage, orders only show here when they were placed in this browser. They always reach you on WhatsApp.'}</p>}
          <Link className="ad-link" to="/admin/orders">All orders →</Link>
        </section>
        <section className="ad-card wide"><h3>Jump to</h3>
          <div className="ad-quick">
            <Link to="/admin/visual">✎ Edit the site visually</Link><Link to="/admin/journal">✦ Journal</Link><Link to="/admin/requests">✉ Requests</Link><Link to="/admin/c/products">Merch products</Link><Link to="/admin/c/services">Services</Link><Link to="/admin/c/projects">Projects</Link><Link to="/admin/c/pricingGroups">Pricing</Link><Link to="/admin/theme">Colours</Link><Link to="/admin/c/brand">Phone & contact</Link>
          </div>
        </section>
      </div>
    </div>
  )
}
