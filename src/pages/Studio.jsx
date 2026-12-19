import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import '../studio.css'
import { products, shop, studio, looks } from '../merch.js'
import { cart, findProduct, findColor } from '../lib/cart.js'
import { kes } from '../lib/money.js'
import { typeName } from '../lib/merchTypes.js'
import { brand } from '../data.js'
import { track, useContentVersion } from '../lib/content.js'
import { MerchArt } from '../components/Merch.jsx'
import { CartDrawer, BagDock, NavBag, flyToBag } from '../components/Bag.jsx'
import { Icon } from '../components/ui.jsx'

/* ───────── helpers ───────── */
const useVW = () => {
  const [w, setW] = useState(() => (typeof innerWidth === 'undefined' ? 1280 : innerWidth))
  useEffect(() => {
    const f = () => setW(innerWidth)
    addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, [])
  return w
}
const variants = () => products.flatMap((p) => p.colors.map((c) => ({ key: p.slug + '|' + c.id, p, c })))
const pad = (n) => String(n).padStart(2, '0')
const MASK = 'radial-gradient(closest-side, #000 58%, transparent 100%)'
const HEAD = ['cap', 'hat', 'beanie', 'bucket']

function Pic({ product, colorId, n = 0 }) {
  const c = findColor(product, colorId)
  const src = c?.images?.[n] || c?.images?.[0]
  return src ? (
    <img className="pic" src={src} alt={`${product.name}, ${c.label}`} draggable="false" />
  ) : (
    <span className="pic art"><MerchArt type={product.type} hex={c?.hex} label={product.name} /></span>
  )
}

// Lift a copy of a product picture off the stage and drop it into the bag.
function drop(el, done) {
  if (!el) return flyToBag(null, { onLand: done })
  const r = el.getBoundingClientRect()
  const w = document.createElement('div')
  Object.assign(w.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', pointerEvents: 'none', zIndex: '399' })
  const src = el.querySelector('img,svg')
  if (src) {
    const c = src.cloneNode(true)
    Object.assign(c.style, { width: '100%', height: '100%', objectFit: 'contain', display: 'block', webkitMaskImage: MASK, maskImage: MASK })
    w.appendChild(c)
  }
  document.body.appendChild(w)
  flyToBag(w, { onLand: done })
  w.remove()
}

// wheel / drag / arrow keys → step(±1). Returns a ref holding the time of the last drag (to ignore the click that follows).
function useNav(ref, step) {
  const dragged = useRef(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let last = 0, sx = null
    const wheel = (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      const t = Date.now()
      if (Math.abs(d) < 10 || t - last < 520) return
      last = t
      step(d > 0 ? 1 : -1)
    }
    const down = (e) => { if (!e.target.closest('button,a,input,select')) sx = e.clientX }
    const up = (e) => {
      if (sx == null) return
      const dx = e.clientX - sx
      sx = null
      if (Math.abs(dx) > 55) { dragged.current = Date.now(); step(dx < 0 ? 1 : -1) }
    }
    const key = (e) => {
      if (e.target.closest?.('input,textarea,select')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1)
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1)
    }
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('keydown', key)
    }
  }, [ref, step])
  return dragged
}

const wrap = (n, i) => (i + n) % n
const relOf = (k, i, n) => {
  let r = k - i
  if (r > n / 2) r -= n
  if (r < -n / 2) r += n
  return r
}

/* ───────── intro curtain ───────── */
function Intro({ onDone }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const a = setTimeout(() => setOpen(true), 1500)
    const b = setTimeout(onDone, 2450)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [onDone])
  return (
    <div className={'st-intro' + (open ? ' open' : '')} onClick={() => { setOpen(true); setTimeout(onDone, 700) }}>
      <i className="in-l" /><i className="in-r" />
      <div className="in-mid">
        <b>{[...'NOX'].map((c, i) => <span key={i} style={{ '--i': i }}>{c}</span>)}</b>
        <em className="mono">{studio.brand.replace('NOX ', '').toUpperCase()}</em>
        <span className="in-bar"><i /></span>
        <small className="mono">{studio.introLine}</small>
      </div>
    </div>
  )
}

/* ───────── scene 1: try the look ───────── */
function LookScene({ vw }) {
  const n = looks.length
  const [i, setI] = useState(0)
  const [sizes, setSizes] = useState({})
  const [added, setAdded] = useState(false)
  const stage = useRef()
  const fig = useRef()
  const step = useCallback((d) => setI((x) => wrap(n, x + d)), [n])
  const dragged = useNav(stage, step)
  const look = looks[i] || looks[0]
  if (!look) return null
  const rows = look.items.map((it, j) => {
    const p = findProduct(it.slug)
    if (!p) return null
    const c = findColor(p, it.color)
    const k = look.id + ':' + j
    const size = sizes[k] || (p.sizes.includes('M') ? 'M' : p.sizes[0])
    return { it, p, c, k, size, j }
  }).filter(Boolean)
  const sub = rows.reduce((s, r) => s + (Number(r.p.price) || 0), 0)
  const types = rows.map((r) => r.p.type)
  const bundle = types.includes('hoodie') && types.includes('tee') && types.some((t) => HEAD.includes(t))
  const save = bundle ? Math.round((sub * (Number(shop.bundleDiscount) || 0)) / 100) : 0
  const addLook = () => {
    drop(fig.current, () => {})
    rows.forEach((r) => cart.add(r.p.slug, r.c.id, r.size, 1))
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }
  return (
    <div className="lk">
      <div className="st-head">
        <h1>{studio.lookTitle}</h1>
        <p>{studio.lookLede}</p>
      </div>
      <div className="lk-stage" ref={stage}>
        {looks.map((lk, k) => {
          const rel = relOf(k, i, n)
          const off = Math.abs(rel)
          return (
            <div
              key={lk.id}
              className={'lk-slide' + (rel === 0 ? ' on' : '') + (off > 1 ? ' far' : '')}
              style={{ '--rel': rel, '--off': Math.min(off, 3), '--sx': vw < 760 ? 46 : 38 }}
              onClick={() => rel && Date.now() - dragged.current > 300 && setI(k)}
              aria-hidden={rel !== 0}
            >
              <figure className="lk-fig" ref={rel === 0 ? fig : null}>
                {lk.items.map((it, j) => {
                  const p = findProduct(it.slug)
                  return p ? <div className={'lk-item it' + j} key={j}><Pic product={p} colorId={it.color} /></div> : null
                })}
                <span className="lk-floor" />
              </figure>
            </div>
          )
        })}
      </div>

      <div className="lk-ctl">
        <button onClick={() => step(-1)} aria-label="Previous look"><Icon name="arrow" size={18} /></button>
        <div className="lk-track" role="tablist">
          {looks.map((lk, k) => <button key={lk.id} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={lk.name} />)}
          <i style={{ '--p': n > 1 ? i / (n - 1) : 0, '--n': n }} />
        </div>
        <button onClick={() => step(1)} aria-label="Next look"><Icon name="arrow" size={18} /></button>
        <span className="mono lk-count">{pad(i + 1)} / {pad(n)}</span>
        <span className="mono lk-tag">{look.tag}</span>
      </div>

      <aside className="lk-panel" key={look.id}>
        <span className="mono lbl">In this look</span>
        <h2>{look.name}</h2>
        <p className="lk-note">{look.note}</p>
        <ul>
          {rows.map((r) => (
            <li key={r.k}>
              <Link to={`/shop/${r.p.slug}?c=${r.c.id}`} className="lk-th"><Pic product={r.p} colorId={r.c.id} /></Link>
              <div className="lk-tx">
                <b>{r.p.name}</b>
                <small className="mono"><i style={{ background: r.c.hex }} />{r.c.label} · {kes(r.p.price)}</small>
                {r.p.sizes.length > 1 ? (
                  <div className="sz">
                    {r.p.sizes.map((s) => <button key={s} className={s === r.size ? 'on' : ''} onClick={() => setSizes({ ...sizes, [r.k]: s })}>{s}</button>)}
                  </div>
                ) : <small className="mono one">One size</small>}
              </div>
            </li>
          ))}
        </ul>
        <div className="lk-tot">
          <span className="mono">Whole look</span>
          <b>{kes(sub - save)}</b>
          {save > 0 ? <s>{kes(sub)}</s> : null}
        </div>
        {save > 0 ? <p className="lk-save mono">{shop.bundleTitle}: you save {kes(save)}</p> : null}
        <button className={'st-btn' + (added ? ' ok' : '')} onClick={addLook}>{added ? <>Added to bag <Icon name="check" size={16} stroke={2.4} /></> : 'Add look to bag'}</button>
      </aside>
    </div>
  )
}

/* ───────── scene 2: the rail ───────── */
function RailScene() {
  const list = variants()
  const sc = useRef()
  const [open, setOpen] = useState(null)
  const [sizes, setSizes] = useState({})
  const [done, setDone] = useState(null)
  const imgRefs = useRef({})
  useEffect(() => {
    const el = sc.current
    let down = false, sx = 0, sl = 0, moved = 0
    const wheel = (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) el.scrollLeft += e.deltaY }
    const pd = (e) => { if (e.pointerType === 'mouse' && !e.target.closest('button,a')) { down = true; sx = e.clientX; sl = el.scrollLeft; moved = 0 } }
    const pm = (e) => { if (down) { const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); el.scrollLeft = sl - dx } }
    const pu = () => { down = false; el.dataset.moved = moved > 6 ? '1' : ''; setTimeout(() => (el.dataset.moved = ''), 60) }
    el.addEventListener('wheel', wheel, { passive: true })
    el.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)
    return () => { el.removeEventListener('wheel', wheel); el.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu) }
  }, [])
  const addIt = (v) => {
    const size = sizes[v.key] || (v.p.sizes.includes('M') ? 'M' : v.p.sizes[0])
    drop(imgRefs.current[v.key], () => {})
    cart.add(v.p.slug, v.c.id, size, 1)
    setDone(v.key)
    setOpen(null)
    setTimeout(() => setDone(null), 1800)
  }
  return (
    <div className="rl">
      <div className="rl-scroll" ref={sc}>
        <div className="rl-track">
          <span className="rl-bar" />
          {list.map((v, k) => {
            const isOpen = open === v.key
            const size = sizes[v.key] || (v.p.sizes.includes('M') ? 'M' : v.p.sizes[0])
            return (
              <div key={v.key} className={'rl-item' + (isOpen ? ' open' : '') + (done === v.key ? ' done' : '')} style={{ '--k': k, '--drop': 18 + ((k * 37) % 46) + 'px', '--sw': 5 + (k % 4) + 's' }}>
                <span className="rl-string" />
                {!v.c.hung && <svg className="rl-hanger" viewBox="0 0 120 40" aria-hidden="true"><path d="M60 4a6 6 0 1 1 5 6L60 18 6 34c-4 2-2 5 2 5h104c4 0 6-3 2-5L60 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                <button className="rl-pic" ref={(el) => { imgRefs.current[v.key] = el }} onClick={() => { if (!sc.current.dataset.moved) setOpen(isOpen ? null : v.key) }} aria-label={`${v.p.name}, ${v.c.label}`}>
                  <Pic product={v.p} colorId={v.c.id} />
                </button>
                <div className="rl-meta">
                  <b>{v.p.name}</b>
                  <small className="mono">{v.c.label} · {kes(v.p.price)}</small>
                </div>
                <div className="rl-pop" onClick={(e) => e.stopPropagation()}>
                  {v.p.sizes.length > 1 ? <div className="sz">{v.p.sizes.map((s) => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSizes({ ...sizes, [v.key]: s })}>{s}</button>)}</div> : null}
                  <button className="st-btn sm" onClick={() => addIt(v)}>Drop in bag</button>
                  <Link className="rl-more mono" to={`/shop/${v.p.slug}?c=${v.c.id}`}>Details</Link>
                </div>
                {done === v.key ? <span className="rl-ok mono">In your bag</span> : null}
              </div>
            )
          })}
          <span className="rl-end" />
        </div>
      </div>
      <h1 className="rl-title">{studio.railTitle}</h1>
      <p className="rl-lede">{studio.railLede}</p>
    </div>
  )
}

/* ───────── scene 3: floating gallery ───────── */
function GalleryScene({ vw }) {
  const list = variants()
  const n = list.length
  const nav = useNavigate()
  const [f, setF] = useState(0)
  const root = useRef()
  const step = useCallback((d) => setF((x) => wrap(n, x + d)), [n])
  const dragged = useNav(root, step)
  useEffect(() => {
    const el = root.current
    let raf = 0
    const mv = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', ((e.clientX / innerWidth - 0.5) * 2).toFixed(3))
        el.style.setProperty('--py', ((e.clientY / innerHeight - 0.5) * 2).toFixed(3))
      })
    }
    window.addEventListener('pointermove', mv)
    return () => { window.removeEventListener('pointermove', mv); cancelAnimationFrame(raf) }
  }, [])
  const cur = list[f]
  if (!cur) return null
  const phone = vw < 760
  const gx = phone ? 150 : 270, gy = phone ? 120 : 175
  return (
    <div className="gl" ref={root}>
      <div className="gl-copy" key={cur.key}>
        <span className="mono">{cur.c.label} · {typeName(cur.p.type)}</span>
        <h1>{cur.p.name}</h1>
        <b className="pr">{kes(cur.p.price)}</b>
        <Link to={`/shop/${cur.p.slug}?c=${cur.c.id}`} className="st-link mono">View details <Icon name="arrow" size={14} /></Link>
      </div>
      <div className="gl-field">
        {list.map((v, k) => {
          const rel = relOf(k, f, n)
          const off = Math.abs(rel)
          if (off > 3) return null
          return (
            <button
              key={v.key}
              className={'gl-item' + (rel === 0 ? ' on' : '')}
              style={{ '--x': rel * gx + 'px', '--y': -rel * gy + (k % 2 ? 26 : -26) + 'px', '--s': Math.max(0.34, 1 - off * 0.21), '--o': off > 2 ? 0 : 1 - off * 0.2, '--b': off > 1 ? (off - 1) * 2.5 + 'px' : '0px', '--z': 10 - off, '--d': (k % 5) * -1.1 + 's', '--depth': 1 - off * 0.25 }}
              onClick={() => { if (Date.now() - dragged.current < 300) return; rel === 0 ? nav(`/shop/${v.p.slug}?c=${v.c.id}`) : setF(k) }}
              aria-label={`${v.p.name}, ${v.c.label}`}
              tabIndex={off > 1 ? -1 : 0}
            >
              <span className="gl-bob"><Pic product={v.p} colorId={v.c.id} n={rel === 0 ? 0 : 1} /></span>
              <i className="gl-shadow" />
            </button>
          )
        })}
      </div>
      <div className="gl-ctl">
        <button onClick={() => step(-1)} aria-label="Previous"><Icon name="arrow" size={18} /></button>
        <span className="mono">{pad(f + 1)} / {pad(n)}</span>
        <button onClick={() => step(1)} aria-label="Next"><Icon name="arrow" size={18} /></button>
      </div>
    </div>
  )
}

/* ───────── product ───────── */
function Detail({ slug }) {
  const p = findProduct(slug)
  const nav = useNavigate()
  const [sp, setSp] = useSearchParams()
  const [size, setSize] = useState('')
  const [shake, setShake] = useState(false)
  const [added, setAdded] = useState(false)
  const [frame, setFrame] = useState(0)
  const touched = useRef(0)
  const stage = useRef()
  const drag = useRef(null)
  const idx = products.findIndex((x) => x.slug === slug)
  const c = findColor(p, sp.get('c'))
  const frames = c?.images || []
  const SEQ = [0, 1, 2, 1]
  useEffect(() => { setSize(p && p.sizes.length === 1 ? p.sizes[0] : ''); setFrame(0) }, [slug])
  useEffect(() => {
    if (frames.length < 2) return
    const t = setInterval(() => { if (Date.now() - touched.current > 3500) setFrame((x) => (x + 1) % 4) }, 2200)
    return () => clearInterval(t)
  }, [frames.length, slug, c?.id])
  const go = useCallback((d) => { const q = wrapProducts(idx + d); nav(`/shop/${products[q].slug}`) }, [idx, nav])
  useEffect(() => {
    const k = (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [go])
  if (!p) return <Navigate to="/shop" replace />
  const add = () => {
    if (!size) { setShake(true); setTimeout(() => setShake(false), 600); return }
    drop(stage.current, () => {})
    cart.add(p.slug, c.id, size, 1)
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }
  const pd = (e) => { drag.current = { x: e.clientX, f: frame }; touched.current = Date.now(); e.currentTarget.setPointerCapture?.(e.pointerId) }
  const pm = (e) => { if (!drag.current) return; touched.current = Date.now(); setFrame(wrapN(4, drag.current.f - Math.round((e.clientX - drag.current.x) / 60))) }
  const pu = () => { drag.current = null }
  const others = products.filter((x) => x.type !== p.type).slice(0, 3)
  const wa = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(`Hi NOX Digital! I'd like the ${p.name} (${c.label}${size && size !== 'One size' ? ', ' + size : ''}).`)}`
  return (
    <div className="pd">
      <div className="pd-scroll">
      <Link className="pd-back mono" to={`/shop?v=${sessionStorage.getItem('nox-studio-view') || 'look'}`}><Icon name="arrow" size={14} /> Back</Link>
      <div className="pd-main">
        <div className="pd-stage" ref={stage} onPointerDown={pd} onPointerMove={pm} onPointerUp={pu} onPointerCancel={pu}>
          <span className="pd-disc" />
          <div className="pd-ph">
            {frames.length ? frames.map((src, k) => <img key={src} className={'pic' + (SEQ[frame] === k ? ' on' : '')} src={src} alt={`${p.name}, ${c.label}`} draggable="false" />) : <span className="pic art on"><MerchArt type={p.type} hex={c?.hex} label={p.name} /></span>}
          </div>
          {frames.length > 1 ? <span className="pd-hint mono">Drag to rotate</span> : null}
        </div>
        <div className="pd-info" key={slug}>
          <span className="mono eb">{typeName(p.type)}{p.badge ? ` · ${p.badge}` : ''}</span>
          <h1>{p.name}</h1>
          <b className="pr">{kes(p.price)}</b>
          <p className="bl">{p.blurb}</p>
          <div className="row"><span className="mono">Colour</span><em>{c.label}</em></div>
          <div className="sw">{p.colors.map((x) => <button key={x.id} className={x.id === c.id ? 'on' : ''} style={{ '--c': x.hex }} onClick={() => { setSp({ c: x.id }, { replace: true }); setFrame(0) }} aria-label={x.label} title={x.label} />)}</div>
          <div className="row"><span className="mono">Size</span>{p.sizes.length === 1 ? <em>{p.sizes[0]}</em> : <em className="mono help">Pick one</em>}</div>
          <div className={'szg' + (shake ? ' shake' : '')}>{p.sizes.map((s) => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>)}</div>
          {shake ? <small className="err mono">Choose a size first</small> : null}
          <button className={'st-btn big' + (added ? ' ok' : '')} onClick={add} disabled={p.inStock === false}>{p.inStock === false ? 'Sold out' : added ? <>Added to bag <Icon name="check" size={16} stroke={2.4} /></> : 'Add to bag'}</button>
          <div className="alt">
            <button className="st-link mono" onClick={() => cart.open()}>View bag</button>
            <a className="st-link mono" href={wa} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
          </div>
          <ul className="det">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
          <div className="cl">
            <span className="mono">{shop.bundleTitle}</span>
            <div>{others.map((o) => <Link key={o.slug} to={`/shop/${o.slug}?c=${findColor(o, c.id).id}`}><Pic product={o} colorId={findColor(o, c.id).id} /><b>{o.name.replace('NOX ', '')}</b><small className="mono">{kes(o.price)}</small></Link>)}</div>
          </div>
        </div>
      </div>
      </div>
      <div className="pd-strip">
        <button onClick={() => go(-1)} aria-label="Previous product"><Icon name="arrow" size={16} /></button>
        <div className="th">{products.map((x, k) => <Link key={x.slug} to={`/shop/${x.slug}`} className={k === idx ? 'on' : ''} aria-label={x.name}><Pic product={x} colorId={x.colors[0].id} /></Link>)}</div>
        <button onClick={() => go(1)} aria-label="Next product"><Icon name="arrow" size={16} /></button>
        <span className="mono cnt">{pad(idx + 1)} / {pad(products.length)}</span>
      </div>
    </div>
  )
}
const wrapN = (n, i) => ((i % n) + n) % n
const wrapProducts = (i) => wrapN(products.length, i)

/* ───────── shell ───────── */
const TABS = [['look', 'Try the look', 'Looks'], ['rail', 'The rail', 'Rail'], ['gallery', 'Gallery', 'Gallery']]

export default function Studio() {
  useContentVersion()
  const { pathname, search } = useLocation()
  const nav = useNavigate()
  const vw = useVW()
  const root = useRef()
  const slug = pathname.split('/')[2]
  const v = new URLSearchParams(search).get('v') || sessionStorage.getItem('nox-studio-view') || 'look'
  const scene = slug ? 'p:' + slug : TABS.some((t) => t[0] === v) ? v : 'look'
  const [intro, setIntro] = useState(() => {
    try { return !sessionStorage.getItem('nox-studio-seen') && !matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
  })
  const finishIntro = useCallback(() => { try { sessionStorage.setItem('nox-studio-seen', '1') } catch { /* ignore */ } setIntro(false) }, [])
  useEffect(() => {
    document.documentElement.classList.add('is-studio')
    document.title = studio.brand + ' · NOX Digital'
    return () => document.documentElement.classList.remove('is-studio')
  }, [])
  useEffect(() => { track(pathname) }, [pathname])
  useEffect(() => { if (!slug) try { sessionStorage.setItem('nox-studio-view', scene) } catch { /* ignore */ } }, [scene, slug])
  useEffect(() => {
    const el = root.current
    let raf = 0
    const mv = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => { el.style.setProperty('--mx', (e.clientX / innerWidth) * 100 + '%'); el.style.setProperty('--my', (e.clientY / innerHeight) * 100 + '%') })
    }
    window.addEventListener('pointermove', mv)
    return () => window.removeEventListener('pointermove', mv)
  }, [])
  const ticker = [...studio.ticker, ...studio.ticker]
  return (
    <div className="studio" ref={root} data-scene={slug ? 'detail' : scene}>
      <header className="st-bar">
        <Link to="/" className="st-exit" aria-label="Exit studio"><Icon name="arrow" size={16} /><span>Exit</span></Link>
        <span className="st-mark mono">{studio.brand}</span>
        <nav className="st-tabs" aria-label="Studio views">
          {TABS.map(([id, label, short]) => (
            <button key={id} className={!slug && scene === id ? 'on' : ''} onClick={() => nav('/shop?v=' + id)}>
              {!slug && scene === id ? <motion.i layoutId="st-pill" className="pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
              <span className="lg">{label}</span><span className="sm">{short}</span>
            </button>
          ))}
        </nav>
        <NavBag />
      </header>

      <AnimatePresence mode="wait">
        <motion.main
          key={scene}
          className={'st-scene' + (slug ? ' scroll' : '')}
          initial={{ opacity: 0, filter: 'blur(26px)', scale: 1.035 }}
          animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
          exit={{ opacity: 0, filter: 'blur(26px)', scale: 0.975 }}
          transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
        >
          {slug ? <Detail slug={slug} /> : scene === 'rail' ? <RailScene /> : scene === 'gallery' ? <GalleryScene vw={vw} /> : <LookScene vw={vw} />}
        </motion.main>
      </AnimatePresence>

      {!slug ? <BagDock side /> : null}
      <div className="st-ticker" aria-hidden="true"><div>{ticker.map((t, i) => <span key={i} className="mono">{t}<i /></span>)}</div></div>
      <CartDrawer />
      {intro ? <Intro onDone={finishIntro} /> : null}
    </div>
  )
}
