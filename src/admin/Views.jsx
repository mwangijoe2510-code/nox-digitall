import { useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS, registry, defaults, state as cs, setCollection, resetCollection, isModified, setText, setImage, setStyle, setCss, importAll, resetAll, exportJSON, publish, useContentVersion } from '../lib/content.js'
import { Editor, IconList, ImageField } from './Fields.jsx'
import { loadOrders, setOrderStatus, deleteOrder, downloadCsv, mailStatus, sendTestEmail, changeLogin, uploadImage, mediaLibrary, deleteMedia, isLocalToken, adminUser } from './adminApi.js'

const kes = (n) => 'KES ' + Math.round(n || 0).toLocaleString('en-KE')

/* ───────────── generic collection editor ───────────── */
export function Collection({ k }) {
  useContentVersion()
  const sec = SECTIONS.find((s) => s.key === k)
  const val = registry[k]
  const [json, setJson] = useState(false)
  const [raw, setRaw] = useState('')
  const [err, setErr] = useState('')
  if (!val) return <div className="ad-page"><h1>Not found</h1></div>
  const openJson = () => { setRaw(JSON.stringify(val, null, 2)); setErr(''); setJson(true) }
  return (
    <div className="ad-page">
      <IconList />
      <div className="ad-page-h">
        <div><h1>{sec?.label || k}</h1><p>{sec?.group} · {isModified(k) ? 'edited from the original' : 'original content'}</p></div>
        <div className="ad-row-btns">
          <button className="ad-btn ghost" onClick={() => (json ? setJson(false) : openJson())}>{json ? 'Form view' : '{ } Raw JSON'}</button>
          {isModified(k) ? <button className="ad-btn ghost" onClick={() => confirm('Put this section back to the original content?') && resetCollection(k)}>Restore original</button> : null}
        </div>
      </div>
      {json ? (
        <div className="ad-card">
          <textarea className="ad-in mono" rows={24} value={raw} onChange={(e) => setRaw(e.target.value)} spellCheck={false} />
          {err ? <p className="ad-err">{err}</p> : null}
          <button className="ad-btn" onClick={() => { try { const v = JSON.parse(raw); if (Array.isArray(v) !== Array.isArray(val)) throw new Error('Must stay ' + (Array.isArray(val) ? 'a list [ ]' : 'an object { }')); setCollection(k, v); setErr(''); setJson(false) } catch (e) { setErr(e.message) } }}>Apply JSON</button>
        </div>
      ) : (
        <div className="ad-card"><Editor value={val} onChange={(nv) => setCollection(k, nv)} name={k} /></div>
      )}
    </div>
  )
}

/* ───────────── orders ───────────── */
const STATUSES = ['new', 'confirmed', 'paid', 'delivered', 'cancelled']
export function Orders() {
  const live = cs.mode === 'remote'
  const [data, setData] = useState({ orders: [], source: '' })
  const [f, setF] = useState('all')
  const reload = () => loadOrders(live).then(setData)
  useEffect(() => { reload() }, [live])
  const list = data.orders.filter((o) => f === 'all' || o.status === f)
  const [busy, setBusy] = useState('')
  const doc = async (o, ext) => { setBusy(o.id + ext); try { const [{ downloadDoc }, { specs }] = await Promise.all([import('../lib/docs.js'), import('../lib/requests.js')]); await downloadDoc(specs.order(o), ext) } finally { setBusy('') } }
  const csv = () => downloadCsv('nox-orders.csv', [['Order', 'Received', 'Status', 'Name', 'Phone', 'Location', 'Items', 'Total (KES)', 'Note'], ...list.map((o) => [o.id, new Date(o.createdAt).toISOString(), o.status, o.name, o.phone, o.location, o.items.map((i) => `${i.qty}x ${i.name}${i.size ? ' ' + i.size : ''}`).join('; '), o.total, o.note])])
  return (
    <div className="ad-page">
      <div className="ad-page-h"><div><h1>Orders</h1><p>Merch orders from the shop · showing {data.source || '…'}</p></div><div className="ad-row-btns"><button className="ad-btn ghost" onClick={csv} disabled={!list.length}>Export CSV</button><button className="ad-btn ghost" onClick={reload}>Refresh</button></div></div>
      {!live ? <div className="ad-banner">Live storage is not connected, so only orders placed in <b>this browser</b> show here. Every order still reaches you on WhatsApp. See Settings → Live storage to see all orders from every customer.</div> : null}
      <div className="ad-chips">{['all', ...STATUSES].map((s) => <button key={s} className={f === s ? 'on' : ''} onClick={() => setF(s)}>{s}{s === 'all' ? ` (${data.orders.length})` : ` (${data.orders.filter((o) => o.status === s).length})`}</button>)}</div>
      {list.length === 0 ? <div className="ad-card"><p className="ad-empty">No orders here yet.</p></div> : list.map((o) => (
        <div className="ad-card ad-order" key={o.id}>
          <div className="ad-order-h"><b>{o.id}</b><span>{new Date(o.createdAt).toLocaleString('en-KE')}</span><span className={'ad-pill ' + o.status}>{o.status}</span><strong>{kes(o.total)}</strong></div>
          <p><b>{o.name || 'No name'}</b> · {o.phone} · {o.location}</p>
          <ul>{o.items.map((i, n) => <li key={n}>{i.qty}× {i.name} <em>{[i.colorLabel, i.size].filter(Boolean).join(' · ')}</em> <span>{kes(i.price * i.qty)}</span></li>)}</ul>
          {o.note ? <p className="tiny">Note: {o.note}</p> : null}
          <div className="ad-row-btns">
            <select className="ad-in sm" value={o.status} onChange={async (e) => { await setOrderStatus(o.id, e.target.value, live); reload() }}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
            <button className="ad-btn sm ghost" disabled={busy === o.id + 'pdf'} onClick={() => doc(o, 'pdf')}>{busy === o.id + 'pdf' ? '…' : '⬇ PDF'}</button>
            <button className="ad-btn sm ghost" disabled={busy === o.id + 'docx'} onClick={() => doc(o, 'docx')}>{busy === o.id + 'docx' ? '…' : '⬇ Word'}</button>
            {o.phone ? <a className="ad-btn sm" target="_blank" rel="noreferrer" href={`https://wa.me/${String(o.phone).replace(/\D/g, '').replace(/^0/, '254')}?text=${encodeURIComponent(`Hi ${o.name || ''}, this is NOX Digital about your order ${o.id}.`)}`}>Reply on WhatsApp</a> : null}
            <button className="ad-btn sm ghost danger" onClick={async () => { if (confirm('Delete this order?')) { await deleteOrder(o.id, live); reload() } }}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ───────────── visual (click-to-edit) ───────────── */
const PAGES = [['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/portfolio', 'Portfolio'], ['/pricing', 'Pricing'], ['/shop', 'Shop'], ['/shop/nox-hoodie', 'Product'], ['/journal', 'Journal'], ['/contact', 'Contact']]
export function Visual() {
  const frame = useRef()
  const [route, setRoute] = useState('/')
  const [w, setW] = useState('100%')
  const [sel, setSel] = useState(null)
  const [val, setVal] = useState('')
  const ver = useContentVersion()
  const ready = useRef(false)
  useEffect(() => {
    const on = (e) => {
      if (e.origin !== location.origin || !e.data) return
      if (e.data.type === 'nox-ready') ready.current = true
      if (e.data.type === 'nox-text') { setSel({ kind: 'text', orig: e.data.orig, cur: e.data.cur }); setVal(e.data.cur) }
      if (e.data.type === 'nox-img') { setSel({ kind: 'img', orig: e.data.orig, cur: e.data.cur }); setVal(e.data.cur) }
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])
  useEffect(() => { frame.current?.contentWindow?.postMessage({ type: 'nox-apply', ov: JSON.parse(JSON.stringify(cs.ov)) }, location.origin) }, [ver])
  const apply = (v) => { if (sel.kind === 'text') setText(sel.orig, v); else setImage(sel.orig, v); setSel({ ...sel, cur: v }); setVal(v) }
  return (
    <div className="ad-visual">
      <div className="ad-vbar">
        <div className="ad-chips tight">{PAGES.map(([p, n]) => <button key={p} className={route === p ? 'on' : ''} onClick={() => { setRoute(p); setSel(null) }}>{n}</button>)}</div>
        <div className="ad-chips tight">{[['100%', 'Desktop'], ['820px', 'Tablet'], ['390px', 'Phone']].map(([x, n]) => <button key={x} className={w === x ? 'on' : ''} onClick={() => setW(x)}>{n}</button>)}</div>
      </div>
      <div className="ad-vwrap">
        <div className="ad-vframe" style={{ width: w }}>
          <iframe ref={frame} title="Site preview" src={route + '?nox-edit=1'} onLoad={() => frame.current?.contentWindow?.postMessage({ type: 'nox-apply', ov: JSON.parse(JSON.stringify(cs.ov)) }, location.origin)} />
        </div>
        <aside className={'ad-vpanel' + (sel ? ' open' : '')}>
          {!sel ? <p className="ad-empty">Click any text or picture on the page to edit it. Changes show straight away.</p> : (
            <>
              <h3>{sel.kind === 'text' ? 'Edit text' : 'Replace picture'}</h3>
              {sel.kind === 'text' ? <textarea className="ad-in" rows={Math.min(12, Math.max(4, Math.ceil(val.length / 34)))} value={val} onChange={(e) => apply(e.target.value)} autoFocus /> : <ImageField value={val} onChange={apply} />}
              <p className="tiny">Original: {sel.orig.slice(0, 90)}</p>
              <div className="ad-row-btns"><button className="ad-btn sm ghost" onClick={() => apply(sel.orig)}>Undo to original</button><button className="ad-btn sm" onClick={() => setSel(null)}>Done</button></div>
              <p className="tiny">Texts that come from lists (products, projects, prices) are best edited under their own section on the left.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}

/* ───────────── all text overrides ───────────── */
export function Texts() {
  useContentVersion()
  const ent = Object.entries(cs.ov.text || {})
  const imgs = Object.entries(cs.ov.img || {})
  return (
    <div className="ad-page">
      <div className="ad-page-h"><div><h1>Text & picture edits</h1><p>Everything you changed with the visual editor.</p></div></div>
      <div className="ad-card">
        {ent.length === 0 && imgs.length === 0 ? <p className="ad-empty">Nothing yet. Open “Edit visually” and click some text.</p> : null}
        {ent.map(([o, n]) => (
          <div className="ad-diff" key={o}><s>{o}</s><textarea className="ad-in" rows={2} value={n} onChange={(e) => setText(o, e.target.value)} /><button className="ad-btn sm ghost" onClick={() => setText(o, '')}>Undo</button></div>
        ))}
        {imgs.map(([o, n]) => <div className="ad-diff" key={o}><s>{o}</s><ImageField value={n} onChange={(v) => setImage(o, v)} /><button className="ad-btn sm ghost" onClick={() => setImage(o, '')}>Undo</button></div>)}
      </div>
    </div>
  )
}

/* ───────────── theme ───────────── */
const VARS = [
  ['--paper', 'Page background'], ['--paper-2', 'Alternate background'], ['--card', 'Cards'], ['--ink', 'Main text'], ['--ink-2', 'Dark sections'], ['--mute', 'Soft text'],
  ['--sun', 'Gold / button'], ['--coral', 'Coral accent'], ['--teal', 'Teal accent'], ['--sky', 'Sky accent'], ['--berry', 'Berry accent'],
]
export function Theme() {
  useContentVersion()
  const [mode, setMode] = useState(document.documentElement.dataset.mode || 'day')
  const cur = cs.ov.style?.[mode] || {}
  const live = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim()
  const toHex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : /^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map((x) => x + x).join('') : '#888888')
  return (
    <div className="ad-page">
      <div className="ad-page-h"><div><h1>Colours & theme</h1><p>Change the colours of the Day or Night theme across the whole website.</p></div>
        <div className="ad-chips tight">{['day', 'night'].map((m) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{m === 'day' ? '☀ Day theme' : '☾ Night theme'}</button>)}</div></div>
      <div className="ad-card">
        <div className="ad-themegrid">
          {VARS.map(([v, n]) => {
            const shown = cur[v] || (document.documentElement.dataset.mode === mode ? live(v) : '')
            return (
              <div className="ad-trow" key={v}>
                <label>{n}<small>{v}</small></label>
                <div className="ad-color"><input type="color" value={toHex(shown)} onChange={(e) => setStyle(mode, v, e.target.value)} /><input className="ad-in" value={cur[v] || ''} placeholder={shown || 'default'} onChange={(e) => setStyle(mode, v, e.target.value)} />{cur[v] ? <button className="ad-btn sm ghost" onClick={() => setStyle(mode, v, '')}>Reset</button> : null}</div>
              </div>
            )
          })}
        </div>
        <p className="tiny">Tip: colours you set apply to the {mode} theme only. To see the {mode === 'day' ? 'night' : 'day'} theme live, pull the cord on the website.{document.documentElement.dataset.mode !== mode ? ' The current values shown are the defaults of the theme you are not viewing.' : ''}</p>
        <button className="ad-btn ghost" onClick={() => { VARS.forEach(([v]) => setStyle(mode, v, '')) }}>Reset {mode} colours</button>
      </div>
      <div className="ad-card"><h3>Extra CSS</h3><p className="tiny">For advanced tweaks. Applies to both themes.</p>
        <textarea className="ad-in mono" rows={6} value={cs.ov.css || ''} placeholder=".hero h1 { letter-spacing: -0.03em }" onChange={(e) => setCss(e.target.value)} />
      </div>
    </div>
  )
}
/* ───────────── media ───────────── */
export function Media() {
  const [lib, setLib] = useState(mediaLibrary())
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const input = useRef()
  const up = async (files) => {
    setBusy(true); setMsg('')
    try {
      for (const f of files) { const r = await uploadImage(f); if (!r.live) setMsg('Live storage is off, so this picture is stored inside the content itself. Connect live storage for lighter pages.'); setLib(mediaLibrary()); if (!r.live) setLib((l) => [{ url: r.url, name: f.name, at: Date.now(), inline: true }, ...l]) }
    } catch (e) { setMsg(e.message) }
    setBusy(false)
  }
  return (
    <div className="ad-page">
      <div className="ad-page-h"><div><h1>Pictures</h1><p>Upload photos, then copy the link into any picture field.</p></div><button className="ad-btn" onClick={() => input.current.click()} disabled={busy}>{busy ? 'Uploading…' : '+ Upload pictures'}</button></div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { up([...e.target.files]); e.target.value = '' }} />
      {msg ? <div className="ad-banner">{msg}</div> : null}
      <div className="ad-card"><div className="ad-media">
        {lib.length === 0 ? <p className="ad-empty">No uploads yet. You can also upload straight from any picture field.</p> : lib.map((m) => (
          <figure key={m.url + m.at}><img src={m.url} alt="" /><figcaption>{m.name}</figcaption>
            <div className="ad-row-btns"><button className="ad-btn sm" onClick={() => navigator.clipboard?.writeText(m.inline ? m.name : location.origin + m.url).then(() => setMsg('Link copied'))}>Copy link</button><button className="ad-btn sm ghost danger" onClick={async () => { await deleteMedia(m.url); setLib(mediaLibrary()) }}>Delete</button></div></figure>
        ))}
      </div></div>
    </div>
  )
}

/* ───────────── settings ───────────── */
export function Settings() {
  const live = cs.mode === 'remote'
  const [f, setF] = useState({ currentUser: adminUser() || 'MyAdminNox', currentPassword: '', newUser: '', newPassword: '', again: '' })
  const [msg, setMsg] = useState({ t: '', ok: false })
  const [pub, setPub] = useState('')
  const [mail, setMail] = useState(undefined)
  const [mailMsg, setMailMsg] = useState('')
  useEffect(() => { mailStatus().then(setMail) }, [])
  const file = useRef()
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([exportJSON()], { type: 'application/json' })); a.download = 'content.json'; a.click() }
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  return (
    <div className="ad-page">
      <div className="ad-page-h"><div><h1>Settings</h1><p>Login, publishing and backups.</p></div></div>
      <div className="ad-grid2">
        <section className="ad-card">
          <h3>Change admin login</h3>
          <div className="ad-form">
            <label>Current username<input className="ad-in" value={f.currentUser} onChange={set('currentUser')} /></label>
            <label>Current password<input className="ad-in" type="password" value={f.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" /></label>
            <label>New username<input className="ad-in" value={f.newUser} onChange={set('newUser')} /></label>
            <label>New password (6+ characters)<input className="ad-in" type="password" value={f.newPassword} onChange={set('newPassword')} autoComplete="new-password" /></label>
            <label>Repeat new password<input className="ad-in" type="password" value={f.again} onChange={set('again')} autoComplete="new-password" /></label>
            {msg.t ? <p className={msg.ok ? 'ad-ok' : 'ad-err'}>{msg.t}</p> : null}
            <button className="ad-btn" onClick={async () => {
              if (f.newPassword !== f.again) return setMsg({ t: 'The new passwords do not match', ok: false })
              try { await changeLogin(f); setMsg({ t: 'Saved. Use the new login next time.', ok: true }); setF({ ...f, currentPassword: '', newPassword: '', again: '' }) } catch (e) { setMsg({ t: e.message, ok: false }) }
            }}>Update login</button>
          </div>
        </section>
        <section className="ad-card">
          <h3>Live storage</h3>
          <p className={'ad-status ' + (live ? 'on' : 'off')}>{live ? '● Connected: edits publish to every visitor' : '○ Not connected: edits are saved in this browser only'}</p>
          {!live ? (
            <ol className="ad-steps">
              <li>In Vercel, open your project → <b>Storage</b> → add <b>Upstash Redis</b> (or Vercel KV).</li>
              <li>Make sure <code>KV_REST_API_URL</code> and <code>KV_REST_API_TOKEN</code> are in the project’s environment variables.</li>
              <li>Redeploy. This page will then show “Connected”, and your login is checked by the server.</li>
            </ol>
          ) : (
            <><button className="ad-btn" onClick={async () => { setPub('Publishing…'); try { await publish(); setPub('Published to the live site ✓') } catch (e) { setPub(e.message) } }}>Publish now</button> {pub ? <span className="tiny">{pub}</span> : null}</>
          )}
          {isLocalToken() ? <p className="tiny warn">You are signed in with the local login. It only keeps casual visitors out of this screen in this browser; it is not real security. With live storage connected, the server checks your password.</p> : null}
        </section>
        <section className="ad-card">
          <h3>Order & request emails</h3>
          <p className={'ad-status ' + (mail?.emailConfigured ? 'on' : 'off')}>{mail === undefined ? '… checking' : mail?.emailConfigured ? `● Email is on. Requests are sent to ${mail.to}` : '○ Email is not set up yet'}</p>
          <p className="tiny">Every order, enquiry, quote and audit request is turned into a branded PDF and Word document and emailed to the address below, with both files attached.</p>
          <label className="ad-form">Notification email (also shown on the website)<input className="ad-in" value={registry.brand?.email || ''} onChange={(e) => setCollection('brand', { ...registry.brand, email: e.target.value })} placeholder="info@noxdigital.co.ke" /></label>
          <p className="tiny">On the server, <code>MAIL_TO</code> (if set) wins, then this address. Customers can never choose the recipient.</p>
          {!mail?.emailConfigured ? (
            <ol className="ad-steps">
              <li>Create a free account at <b>resend.com</b> and verify your domain (or use their test sender).</li>
              <li>In Vercel → Settings → Environment Variables add <code>RESEND_API_KEY</code>, and optionally <code>MAIL_FROM</code> and <code>MAIL_TO</code>.</li>
              <li>Redeploy, then press the test button below.</li>
            </ol>
          ) : null}
          <div className="ad-row-btns"><button className="ad-btn" disabled={!mail || mailMsg === '…'} onClick={async () => { setMailMsg('…'); const r = await sendTestEmail(); setMailMsg(r.ok || r.emailed ? 'Test email sent ✓ Check your inbox.' : r.error || 'Could not send') }}>Send test email</button>{mailMsg && mailMsg !== '…' ? <span className="tiny">{mailMsg}</span> : null}</div>
          {mail === null ? <p className="tiny warn">Sign in with live storage connected to test email. Locally the site still lets customers download their documents.</p> : null}
        </section>
        <section className="ad-card">
          <h3>Backup & publish without a server</h3>
          <p className="tiny">Download everything you changed as <code>content.json</code>. Put it in the project’s <code>public/</code> folder and redeploy to publish it for all visitors, no database needed.</p>
          <div className="ad-row-btns"><button className="ad-btn" onClick={download}>Download content.json</button><button className="ad-btn ghost" onClick={() => file.current.click()}>Import file</button></div>
          <input ref={file} type="file" accept="application/json" hidden onChange={async (e) => { try { importAll(JSON.parse(await e.target.files[0].text())); setPub('Imported ✓') } catch { setPub('That file is not valid') } e.target.value = '' }} />
        </section>
        <section className="ad-card">
          <h3>Danger zone</h3>
          <p className="tiny">Put the whole website back to the original content, removing every edit.</p>
          <button className="ad-btn danger" onClick={() => confirm('Remove ALL edits and restore the original website?') && resetAll()}>Reset entire website</button>
        </section>
      </div>
    </div>
  )
}
