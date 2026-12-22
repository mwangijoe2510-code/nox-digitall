import { useEffect, useMemo, useState } from 'react'
import { registry, setCollection, resetCollection, isModified, useContentVersion } from '../lib/content.js'
import { ImageField } from './Fields.jsx'
import { loadRequests, setRequestStatus, deleteRequest, downloadCsv } from './adminApi.js'
import { state as cs } from '../lib/content.js'

const slugify = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70)
const today = () => new Date().toISOString().slice(0, 10)
const words = (p) => (p.body || []).map((b) => (Array.isArray(b.x) ? b.x.join(' ') : b.x || '')).join(' ').split(/\s+/).filter(Boolean).length
const BLOCKS = [['p', 'Paragraph'], ['h', 'Heading'], ['ul', 'Bullet list'], ['q', 'Pull quote']]

/* ───────────── Journal manager ───────────── */
export function Journal() {
  useContentVersion()
  const posts = registry.posts
  const [sel, setSel] = useState(posts[0]?.slug || '')
  const [q, setQ] = useState('')
  const [f, setF] = useState('all')
  const [mobileEdit, setMobileEdit] = useState(false)
  const cur = posts.find((p) => p.slug === sel)
  const cats = useMemo(() => Array.from(new Set(posts.map((p) => p.category).filter(Boolean))), [posts.length, posts.map((p) => p.category).join('|')])
  const save = (next) => setCollection('posts', next)
  const patch = (slug, ch) => save(posts.map((p) => (p.slug === slug ? { ...p, ...ch } : p)))
  const list = posts.filter((p) => (f === 'all' || (f === 'draft') === !!p.draft) && (!q || (p.title + ' ' + p.category + ' ' + p.slug).toLowerCase().includes(q.toLowerCase())))
  const uniq = (base) => { let s = base || 'new-post', n = 2; while (posts.some((p) => p.slug === s)) s = (base || 'new-post') + '-' + n++; return s }
  const add = () => {
    const slug = uniq('new-post')
    save([{ slug, title: 'Untitled post', category: cats[0] || 'Strategy', date: today(), excerpt: '', image: '', draft: true, body: [{ t: 'p', x: '' }] }, ...posts])
    setSel(slug); setMobileEdit(true)
  }
  const dup = () => { if (!cur) return; const slug = uniq(cur.slug + '-copy'); const i = posts.indexOf(cur); const n = [...posts]; n.splice(i + 1, 0, { ...JSON.parse(JSON.stringify(cur)), slug, title: cur.title + ' (copy)', draft: true, date: today() }); save(n); setSel(slug) }
  const del = () => { if (!cur || !confirm(`Delete “${cur.title}”? This cannot be undone (use Restore original in the generic editor to bring defaults back).`)) return; const n = posts.filter((p) => p !== cur); save(n); setSel(n[0]?.slug || '') }
  const published = posts.filter((p) => !p.draft).length

  return (
    <div className="ad-page wide">
      <div className="ad-page-h">
        <div><h1>Journal</h1><p>{published} published · {posts.length - published} draft · write, edit, hide or delete articles. Changes show on <a className="ad-link inline" href="/journal" target="_blank" rel="noreferrer">/journal</a> straight away.</p></div>
        <div className="ad-row-btns">
          {isModified('posts') ? <button className="ad-btn ghost" onClick={() => confirm('Put the Journal back to the original articles? Your edits to it will be lost.') && resetCollection('posts')}>Restore original</button> : null}
          <button className="ad-btn" onClick={add}>＋ New article</button>
        </div>
      </div>
      <div className={'jn' + (mobileEdit ? ' editing' : '')}>
        <aside className="jn-list">
          <input className="ad-in" placeholder="Search articles…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="ad-chips tight">{[['all', 'All'], ['pub', 'Published'], ['draft', 'Drafts']].map(([k, l]) => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{l}</button>)}</div>
          <div className="jn-items">
            {list.length === 0 ? <p className="ad-empty">No articles match.</p> : list.map((p) => (
              <button key={p.slug} className={'jn-it' + (p.slug === sel ? ' on' : '')} onClick={() => { setSel(p.slug); setMobileEdit(true) }}>
                <b>{p.title || 'Untitled'}</b>
                <span>{p.category || 'No category'} · {p.date}</span>
                <em className={p.draft ? 'draft' : 'live'}>{p.draft ? 'Draft' : 'Live'}</em>
              </button>
            ))}
          </div>
        </aside>
        {cur ? <PostEditor key={cur.slug} p={cur} cats={cats} patch={(ch) => { patch(cur.slug, ch); if (ch.slug) setSel(ch.slug) }} dup={dup} del={del} back={() => setMobileEdit(false)} posts={posts} /> : <div className="ad-card jn-ed"><p className="ad-empty">Pick an article on the left, or write a new one.</p></div>}
      </div>
    </div>
  )
}

function PostEditor({ p, cats, patch, dup, del, back, posts }) {
  const [slugTouched, setSlugTouched] = useState(true)
  const body = p.body || []
  const setBody = (b) => patch({ body: b })
  const setBlock = (i, ch) => setBody(body.map((b, n) => (n === i ? { ...b, ...ch } : b)))
  const move = (i, d) => { const n = [...body]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setBody(n) }
  const slugClash = posts.some((x) => x !== p && x.slug === p.slug)
  const open = () => window.open('/journal/' + p.slug, '_blank')
  return (
    <section className="ad-card jn-ed">
      <button className="ad-btn sm ghost jn-back" onClick={back}>← All articles</button>
      <div className="jn-bar">
        <button type="button" className={'ad-switch' + (!p.draft ? ' on' : '')} onClick={() => patch({ draft: !p.draft })}><i /><span>{p.draft ? 'Draft: hidden from visitors' : 'Published'}</span></button>
        <div className="ad-row-btns"><button className="ad-btn sm ghost" onClick={open}>Preview ↗</button><button className="ad-btn sm ghost" onClick={dup}>Duplicate</button><button className="ad-btn sm ghost danger" onClick={del}>Delete</button></div>
      </div>
      <div className="ad-form">
        <label>Title<input className="ad-in" value={p.title || ''} onChange={(e) => { const t = e.target.value; patch({ title: t }) }} /></label>
        <div className="jn-row">
          <label>Category<input className="ad-in" list="jn-cats" value={p.category || ''} onChange={(e) => patch({ category: e.target.value })} /><datalist id="jn-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></label>
          <label>Date<input className="ad-in" type="date" value={p.date || ''} onChange={(e) => patch({ date: e.target.value })} /></label>
          <label>Web address<input className="ad-in mono" value={p.slug} onChange={(e) => { setSlugTouched(true); const v = slugify(e.target.value) || 'post'; if (!posts.some((x) => x !== p && x.slug === v)) patch({ slug: v }) }} /></label>
        </div>
        {slugClash ? <p className="ad-err">Another article already uses this address.</p> : null}
        <p className="tiny">Address: <code>/journal/{p.slug}</code> · {words(p)} words · about {Math.max(2, Math.round(words(p) / 190))} min read. {!p.draft ? '' : <button type="button" className="ad-link-btn" onClick={() => patch({ slug: slugify(p.title) || p.slug })}>Make address from title</button>}</p>
        <label>Short summary (shown on cards and at the top)<textarea className="ad-in" rows={3} value={p.excerpt || ''} onChange={(e) => patch({ excerpt: e.target.value })} /></label>
        <div className="ad-field"><label>Cover picture (optional)</label><ImageField value={p.image || ''} onChange={(v) => patch({ image: v })} /></div>
        {p.image ? <label>Picture description (read out by screen readers, shown if the picture fails)<input className="ad-in" value={p.imageAlt || ''} placeholder="Describe what the picture shows" onChange={(e) => patch({ imageAlt: e.target.value })} /></label> : null}
      </div>
      <h3 className="jn-h">Article body</h3>
      <div className="jn-blocks">
        {body.map((b, i) => (
          <div className={'jn-block t-' + b.t} key={i}>
            <div className="jn-bh">
              <select className="ad-in sm" value={b.t} onChange={(e) => { const t = e.target.value; const x = t === 'ul' ? (Array.isArray(b.x) ? b.x : String(b.x || '').split('\n').filter(Boolean)) : Array.isArray(b.x) ? b.x.join('\n') : b.x; setBlock(i, { t, x }) }}>{BLOCKS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              <div className="ad-item-tools"><button title="Up" onClick={() => move(i, -1)} disabled={i === 0}>↑</button><button title="Down" onClick={() => move(i, 1)} disabled={i === body.length - 1}>↓</button><button className="del" title="Remove" onClick={() => setBody(body.filter((_, n) => n !== i))}>✕</button></div>
            </div>
            {b.t === 'ul'
              ? <textarea className="ad-in" rows={Math.max(3, (b.x || []).length + 1)} placeholder="One bullet per line" value={(Array.isArray(b.x) ? b.x : [b.x || '']).join('\n')} onChange={(e) => setBlock(i, { x: e.target.value.split('\n') })} onBlur={(e) => setBlock(i, { x: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })} />
              : <textarea className="ad-in" rows={b.t === 'h' ? 1 : 4} placeholder={b.t === 'h' ? 'Heading' : b.t === 'q' ? 'A standout line' : 'Write a paragraph…'} value={b.x || ''} onChange={(e) => setBlock(i, { x: e.target.value })} />}
          </div>
        ))}
      </div>
      <div className="ad-row-btns jn-add">{BLOCKS.map(([k, l]) => <button key={k} className="ad-btn sm ghost" onClick={() => setBody([...body, { t: k, x: k === 'ul' ? [''] : '' }])}>＋ {l}</button>)}</div>
    </section>
  )
}

/* ───────────── Requests inbox ───────────── */
export const REQ_STATUS = ['new', 'contacted', 'quoted', 'won', 'closed']
const KIND_LABEL = { enquiry: 'Enquiry', quote: 'Quote request', audit: 'Audit request', order: 'Order' }
export const reqSummary = (r) => {
  const s = r.spec || {}
  const rows = (s.sections || []).flatMap((x) => x.rows || [])
  if (s.kind === 'quote') return (s.totals || []).map((t) => t[1]).join(' ') + (s.meta?.[1] ? ' · ' + s.meta[1][1] : '')
  return (rows.find((x) => /about|services/i.test(x[0])) || rows[0] || [])[1] || (s.notes || '').slice(0, 120)
}
export function Requests() {
  const live = cs.mode === 'remote'
  const [data, setData] = useState({ items: [], source: '' })
  const [f, setF] = useState('all')
  const [k, setK] = useState('all')
  const [busy, setBusy] = useState('')
  const reload = () => loadRequests(live).then(setData)
  useEffect(() => { reload() }, [live])
  const list = data.items.filter((r) => (f === 'all' || r.status === f) && (k === 'all' || r.kind === k))
  const doc = async (r, ext) => { setBusy(r.id + ext); try { const { downloadDoc } = await import('../lib/docs.js'); await downloadDoc(r.spec) } finally { setBusy('') } }
  const csv = () => downloadCsv('nox-requests.csv', [['Reference', 'Type', 'Received', 'Status', 'Name', 'Phone', 'Email', 'Summary'], ...list.map((r) => [r.id, KIND_LABEL[r.kind] || r.kind, new Date(r.createdAt).toISOString(), r.status, r.spec?.customer?.name, r.spec?.customer?.phone, r.spec?.customer?.email, reqSummary(r)])])
  return (
    <div className="ad-page">
      <div className="ad-page-h"><div><h1>Requests</h1><p>Enquiries, quote requests and audit requests · showing {data.source || '…'}</p></div>
        <div className="ad-row-btns"><button className="ad-btn ghost" onClick={csv} disabled={!list.length}>Export CSV</button><button className="ad-btn ghost" onClick={reload}>Refresh</button></div></div>
      {!live ? <div className="ad-banner">Live storage is not connected, so only requests sent from <b>this browser</b> show here. Each request is still emailed to you (when email is set up) and can be sent over WhatsApp. See Settings.</div> : null}
      <div className="ad-chips">{['all', ...REQ_STATUS].map((s) => <button key={s} className={f === s ? 'on' : ''} onClick={() => setF(s)}>{s} ({s === 'all' ? data.items.length : data.items.filter((r) => r.status === s).length})</button>)}</div>
      <div className="ad-chips">{['all', 'enquiry', 'quote', 'audit'].map((s) => <button key={s} className={k === s ? 'on' : ''} onClick={() => setK(s)}>{s === 'all' ? 'Every type' : KIND_LABEL[s]}</button>)}</div>
      {list.length === 0 ? <div className="ad-card"><p className="ad-empty">Nothing here yet. When a visitor sends an enquiry, asks for a quote or an audit, it lands here with a ready PDF document.</p></div> : list.map((r) => {
        const c = r.spec?.customer || {}
        const wa = c.phone ? `https://wa.me/${String(c.phone).replace(/\D/g, '').replace(/^0/, '254')}?text=${encodeURIComponent(`Hi ${c.name || ''}, this is NOX Digital about your ${KIND_LABEL[r.kind]?.toLowerCase() || 'request'} ${r.id}.`)}` : ''
        return (
          <div className="ad-card ad-order" key={r.id}>
            <div className="ad-order-h"><b>{r.id}</b><span className="ad-pill kind">{KIND_LABEL[r.kind] || r.kind}</span><span>{new Date(r.createdAt).toLocaleString('en-KE')}</span><span className={'ad-pill rq-' + r.status}>{r.status}</span></div>
            <p><b>{c.name || 'No name'}</b>{c.phone ? ' · ' + c.phone : ''}{c.email ? ' · ' + c.email : ''}</p>
            {reqSummary(r) ? <p className="tiny rq-sum">{reqSummary(r)}</p> : null}
            <div className="ad-row-btns">
              <select className="ad-in sm" value={r.status} onChange={async (e) => { await setRequestStatus(r.id, e.target.value, live); reload() }}>{REQ_STATUS.map((s) => <option key={s}>{s}</option>)}</select>
              <button className="ad-btn sm ghost" disabled={busy === r.id + 'pdf'} onClick={() => doc(r, 'pdf')}>{busy === r.id + 'pdf' ? '…' : '⬇ PDF'}</button>
              {wa ? <a className="ad-btn sm" target="_blank" rel="noreferrer" href={wa}>WhatsApp</a> : null}
              {c.email ? <a className="ad-btn sm ghost" href={`mailto:${c.email}?subject=${encodeURIComponent('Your NOX Digital request ' + r.id)}`}>Email</a> : null}
              <button className="ad-btn sm ghost danger" onClick={async () => { if (confirm('Delete this request?')) { await deleteRequest(r.id, live); reload() } }}>Delete</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
