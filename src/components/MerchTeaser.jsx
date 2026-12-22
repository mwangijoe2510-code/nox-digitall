import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { products, shop } from '../merch.js'
import { Icon } from './ui.jsx'
import { MerchPic } from './Merch.jsx'
import { Head } from './shared.jsx'
import { isHead, thumb, typeName } from '../lib/merchTypes.js'
import { kes } from '../lib/money.js'

// Home page: "Wear the studio." A lit stage that shows one piece at a time, large and clear.
// Garments hang from a bar (the hook is part of the photo), headwear sits on a plank. The stage turns light behind dark pieces
// and dark behind light ones, so every colour reads clearly. The index underneath keeps all 11 pieces in view; colour dots reach all 29 colourways.
const HERO = { 'nox-hoodie': 'black', 'nox-quarter-zip': 'cream', 'nox-polo': 'white', 'nox-cap': 'black', 'nox-trucker': 'bw', 'nox-beanie': 'white', 'nox-bucket-hat': 'black' }
const heroOf = (p) => (p.colors.some((c) => c.id === HERO[p.slug]) ? HERO[p.slug] : p.colors[0]?.id)
const lum = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '')
  if (!m) return 0.6
  const n = parseInt(m[1], 16)
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}
const GAP = 5200 // ms each piece stays up while the stage plays by itself

export default function MerchTeaser() {
  const list = products.filter((p) => p.colors?.length)
  const n = list.length
  const [i, setI] = useState(0)
  const [cid, setCid] = useState(() => heroOf(list[0]))
  const [auto, setAuto] = useState(true)
  const [view, setView] = useState(false)
  const [hold, setHold] = useState(false)
  const root = useRef(null)
  const stage = useRef(null)
  const drag = useRef(null)
  const swiped = useRef(0)
  const p = list[i]
  const c = p.colors.find((x) => x.id === cid) || p.colors[0]
  const head = isHead(p.type)
  const lit = lum(c.hex) < 0.3 // dark pieces get the light stage, light pieces the dark stage

  const go = useCallback((k, manual) => {
    const j = ((k % n) + n) % n
    setI(j); setCid(heroOf(list[j]))
    if (manual) setAuto(false)
  }, [list, n])

  // only play while the stage is on screen, and never for people who ask for less motion
  useEffect(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') { setView(true); return }
    const io = new IntersectionObserver(([e]) => setView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!auto || !view || hold || calm) return
    const t = setTimeout(() => go(i + 1), GAP)
    return () => clearTimeout(t)
  }, [auto, view, hold, calm, i, go])

  // have the next picture ready before it is shown
  useEffect(() => {
    const nx = list[(i + 1) % n]
    const src = nx?.colors.find((x) => x.id === heroOf(nx))?.images?.[0]
    if (src) { const im = new Image(); im.decoding = 'async'; im.src = src }
  }, [i, list, n])

  // a little parallax toward the pointer (mouse only)
  const move = (e) => {
    if (e.pointerType !== 'mouse' || !stage.current) return
    const r = stage.current.getBoundingClientRect()
    stage.current.style.setProperty('--px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3))
    stage.current.style.setProperty('--py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3))
  }
  const down = (e) => { drag.current = { x: e.clientX, y: e.clientY } }
  const up = (e) => {
    const d = drag.current; drag.current = null
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped.current = Date.now(); go(i + (dx < 0 ? 1 : -1), true) }
  }

  const num = String(i + 1).padStart(2, '0')
  return (
    <section className="section merch-teaser">
      <div className="wrap">
        <Head label={shop.eyebrow} num="NEW" lede={shop.lede}>
          Wear
          <br />
          <span className="dim">the studio.</span>
        </Head>

        <div
          ref={root}
          className={'wt' + (lit ? ' is-lit' : '') + (head ? ' is-head' : ' is-wear')}
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={() => setHold(false)}
        >
          <div className="wt-main">
            <div className="wt-stage" ref={stage} onPointerMove={move} onPointerDown={down} onPointerUp={up} onPointerCancel={() => { drag.current = null }}>
              <span className="wt-disc" aria-hidden="true" />
              <svg className="wt-orbit" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
                <defs><path id="wt-circ" d="M300,300 m-262,0 a262,262 0 1,1 524,0 a262,262 0 1,1 -524,0" /></defs>
                <text><textPath href="#wt-circ" startOffset="0">NOX MERCH  ·  WEAR THE STUDIO  ·  MADE FOR PEOPLE WHO BUILD THINGS  ·  NOX MERCH  ·  WEAR THE STUDIO  ·  MADE FOR PEOPLE WHO BUILD THINGS  ·</textPath></text>
              </svg>
              {head ? <span className="wt-plank" aria-hidden="true" /> : <span className="wt-bar" aria-hidden="true" />}
              <div className="wt-item" key={p.slug + c.id}>
                <Link className="wt-link" onClick={(e) => { if (Date.now() - swiped.current < 450) e.preventDefault() }} to={`/shop/${p.slug}?c=${c.id}`} aria-label={`Open ${p.name}, ${c.label}, in the studio`}>
                  <span className="wt-sway">
                    <MerchPic product={p} colorId={c.id} eager={i === 0} sizes="(max-width: 700px) 72vw, (max-width: 1100px) 40vw, 440px" />
                  </span>
                </Link>
              </div>
              <span className="wt-count mono" aria-hidden="true"><b>{num}</b> / {String(n).padStart(2, '0')}</span>
              <button type="button" className="wt-arrow prev" onClick={() => go(i - 1, true)} aria-label="Previous piece"><Icon name="arrow" size={18} /></button>
              <button type="button" className="wt-arrow next" onClick={() => go(i + 1, true)} aria-label="Next piece"><Icon name="arrow" size={18} /></button>
            </div>

            <div className="wt-info" key={p.slug} aria-live="polite">
              <p className="wt-kicker mono">{num} · {typeName(p.type)}{p.badge ? <em>{p.badge}</em> : null}</p>
              <h3>{p.name}</h3>
              <p className="wt-blurb">{p.blurb}</p>
              <div className="wt-sw" role="group" aria-label={`${p.name} colours`}>
                <span className="wt-swl mono">Colour · <b>{c.label}</b></span>
                <span className="wt-dots">
                  {p.colors.map((x) => (
                    <button key={x.id} type="button" className={x.id === c.id ? 'on' : ''} style={{ background: x.hex }} aria-label={x.label} aria-pressed={x.id === c.id} onClick={() => { setCid(x.id); setAuto(false) }} />
                  ))}
                </span>
              </div>
              <p className="wt-price"><b>{kes(p.price)}</b><small className="mono">{p.colors.length} colour{p.colors.length === 1 ? '' : 's'}</small></p>
              <div className="wt-cta">
                <Link to={`/shop/${p.slug}?c=${c.id}`} className="btn btn-dark btn-lg">Open in the studio <Icon name="arrow" size={18} /></Link>
                <Link to="/shop?v=look" className="wt-link2">Shop the looks <Icon name="arrowUR" size={15} /></Link>
              </div>
            </div>
          </div>

          <ol className={'wt-index' + (auto && view && !calm && !hold ? ' is-playing' : '')} aria-label="All pieces">
            {list.map((q, k) => {
              const qc = q.colors.find((x) => x.id === heroOf(q)) || q.colors[0]
              const src = qc?.images?.[0]
              return (
                <li key={q.slug}>
                  <button type="button" className={k === i ? 'on' : ''} aria-label={`Show ${q.name}`} aria-current={k === i ? 'true' : undefined} onClick={() => go(k, true)}>
                    {src ? <img src={thumb(src)} alt="" width="360" height={isHead(q.type) ? 315 : 450} loading="lazy" decoding="async" draggable="false" /> : null}
                    <span className="mono">{String(k + 1).padStart(2, '0')}</span>
                    <i key={k === i ? 'p' + i : 'x'} style={{ '--gap': GAP + 'ms' }} />
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="wt-foot">
          <Link to="/shop" className="btn btn-dark btn-lg">Open the shop <Icon name="arrow" size={18} /></Link>
          <Link to="/shop?install=1" className="wt-app"><Icon name="download" size={16} stroke={1.8} /> Get the NOX Studio app</Link>
        </div>
      </div>
    </section>
  )
}
