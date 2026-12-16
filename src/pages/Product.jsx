import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { products, shop } from '../merch.js'
import { brand } from '../data.js'
import { cart } from '../lib/cart.js'
import { kes, waLink } from '../lib/money.js'
import { useDocTitle } from '../components/shared.jsx'
import { Icon, Reveal } from '../components/ui.jsx'
import { MerchArt, RailCard } from '../components/Merch.jsx'
import { BagDock, flyToBag } from '../components/Bag.jsx'
import { Rail } from './Shop.jsx'
import NotFound from './NotFound.jsx'

const VIEWS = ['Front', 'Side', 'Back']

/* Drag-to-rotate showroom. Frames crossfade as you spin; idle, it turns on its own. */
function Spin({ product, color }) {
  const imgs = color.images || []
  const n = imgs.length
  const wrap = useRef(null)
  const frames = useRef([])
  const st = useRef({ pos: 0, target: 0, drag: null, hover: false, raf: 0, vis: true, idle: 0 })
  const [label, setLabel] = useState(0)

  const paint = () => {
    const s = st.current
    frames.current.forEach((el, i) => {
      if (!el) return
      let d = Math.abs(((s.pos - i) % n + n) % n)
      d = Math.min(d, n - d)
      const w = Math.max(0, 1 - d * 1.6)
      el.style.opacity = w.toFixed(3)
      el.style.transform = `translate3d(${(((((s.pos - i) % n) + n) % n > n / 2 ? 1 : -1) * d * 28).toFixed(1)}px,0,0) scale(${(1 - d * 0.04).toFixed(3)})`
    })
    const k = ((Math.round(s.pos) % n) + n) % n
    setLabel((l) => (l === k ? l : k))
  }
  const loop = () => {
    const s = st.current
    s.raf = 0
    if (!s.vis || n < 2) return
    if (!s.drag) {
      if (!s.hover) {
        s.idle += 16
        if (s.idle > 2600) {
          s.idle = 0
          s.target = Math.round(s.pos) + 1
        }
      }
      s.pos += (s.target - s.pos) * 0.09
      if (Math.abs(s.target - s.pos) < 0.001) s.pos = s.target
    }
    paint()
    s.raf = requestAnimationFrame(loop)
  }
  useEffect(() => {
    const s = st.current
    s.pos = s.target = 0
    paint()
    if (n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => {
      s.vis = e.isIntersecting
      if (s.vis && !s.raf) s.raf = requestAnimationFrame(loop)
    })
    io.observe(wrap.current)
    s.raf = requestAnimationFrame(loop)
    return () => {
      io.disconnect()
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [color.id, n])

  const go = (i) => {
    const s = st.current
    s.idle = 0
    const base = Math.round(s.pos)
    const cur = ((base % n) + n) % n
    let d = i - cur
    if (d > n / 2) d -= n
    if (d < -n / 2) d += n
    s.target = base + d
    if (!s.raf) s.raf = requestAnimationFrame(loop)
  }
  const down = (e) => {
    const s = st.current
    s.drag = { x: e.clientX, p: s.pos }
    s.idle = 0
    e.currentTarget.setPointerCapture(e.pointerId)
    wrap.current.classList.add('grab')
  }
  const move = (e) => {
    const s = st.current
    const r = wrap.current.getBoundingClientRect()
    wrap.current.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    wrap.current.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
    if (s.drag) {
      s.pos = s.drag.p - (e.clientX - s.drag.x) / 150
      s.target = s.pos
      paint()
    }
  }
  const up = () => {
    const s = st.current
    if (!s.drag) return
    s.drag = null
    s.target = Math.round(s.pos)
    wrap.current.classList.remove('grab')
    if (!s.raf) s.raf = requestAnimationFrame(loop)
  }

  return (
    <div className="pd-spin">
      <div
        className="pd-stage"
        ref={wrap}
        onPointerDown={n > 1 ? down : undefined}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerEnter={() => (st.current.hover = true)}
        onPointerLeave={() => {
          st.current.hover = false
          up()
        }}
        data-fly
      >
        <span className="pd-wm" aria-hidden="true">NOX</span>
        {n > 0 ? (
          <div className="pd-frames">
            {imgs.map((src, i) => (
              <img key={src + i} ref={(el) => (frames.current[i] = el)} src={src} alt={i === 0 ? `${product.name}, ${color.label}` : ''} draggable="false" style={{ opacity: i === 0 ? 1 : 0 }} />
            ))}
          </div>
        ) : (
          <div className="pd-art"><MerchArt type={product.type} hex={color.hex} label={product.name} /></div>
        )}
        {n > 1 && <span className="pd-hint mono"><Icon name="arrow" size={13} className="flip" /> Drag to rotate <Icon name="arrow" size={13} /></span>}
        {n === 0 && <span className="pd-hint mono">Studio illustration · 3D render coming soon</span>}
      </div>
      {n > 1 && (
        <div className="pd-views" role="tablist" aria-label="Views">
          {imgs.map((_, i) => (
            <button key={i} role="tab" aria-selected={label === i} className={label === i ? 'on' : ''} onClick={() => go(i)}>{VIEWS[i] || `View ${i + 1}`}</button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Product() {
  const { slug } = useParams()
  const p = products.find((x) => x.slug === slug)
  const [ci, setCi] = useState(0)
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [err, setErr] = useState(false)
  const stage = useRef(null)
  useDocTitle(p?.name || 'Shop')
  useEffect(() => {
    setCi(0)
    setSize(p && p.sizes.length === 1 ? p.sizes[0] : '')
    setQty(1)
    setErr(false)
  }, [slug])
  const others = useMemo(() => products.filter((x) => x.slug !== slug), [slug])
  if (!p) return <NotFound />
  const c = p.colors[ci] || p.colors[0]

  const need = () => {
    if (!size) {
      setErr(true)
      setTimeout(() => setErr(false), 900)
      return true
    }
    return false
  }
  const add = (e) => {
    if (need()) return
    flyToBag(stage.current?.querySelector('.pd-stage') || stage.current)
    cart.add(p.slug, c.id, size, qty)
  }
  const wa = () => {
    if (need()) return
    window.open(
      waLink(brand.whatsapp, `Hi NOX Digital! I'd like to order ${qty}× ${p.name} (${c.label}${size !== 'One size' ? ', ' + size : ''}) — ${kes(p.price * qty)}. Please confirm delivery.`),
      '_blank',
      'noopener',
    )
  }
  const lookAll = () => {
    const pick = (t) => products.find((x) => x.type === t && x.inStock)
    ;[pick('hoodie'), pick('tee'), pick('cap')].filter(Boolean).forEach((x) => {
      const sz = x.sizes.includes('M') ? 'M' : x.sizes[0]
      cart.add(x.slug, x.colors[0].id, sz, 1)
    })
    cart.open()
  }

  return (
    <>
      <section className="pd section" ref={stage}>
        <div className="wrap pd-grid">
          <Reveal className="pd-left">
            <nav className="crumbs mono" aria-label="Breadcrumb"><Link to="/shop">Shop</Link><span>/</span><b>{p.name}</b></nav>
            <Spin key={p.slug + c.id} product={p} color={c} />
          </Reveal>

          <Reveal className="pd-info" delay={0.08}>
            {p.badge && <span className="rbadge mono inline">{p.badge}</span>}
            <h1 className="pd-title">{p.name}</h1>
            <p className="pd-price">{kes(p.price)}</p>
            <p className="pd-blurb">{p.blurb}</p>

            <div className="pd-opt">
              <div className="pd-opt-h"><span className="mono">Colour</span><b>{c.label}</b></div>
              <div className="pd-colors" role="radiogroup" aria-label="Colour">
                {p.colors.map((k, i) => (
                  <button key={k.id} role="radio" aria-checked={i === ci} className={i === ci ? 'on' : ''} style={{ '--sw': k.hex }} onClick={() => setCi(i)} aria-label={k.label} title={k.label} />
                ))}
              </div>
            </div>

            <div className={`pd-opt ${err ? 'shake' : ''}`}>
              <div className="pd-opt-h"><span className="mono">Size</span>{err && <b className="bad">Pick a size</b>}</div>
              <div className="pd-sizes" role="radiogroup" aria-label="Size">
                {p.sizes.map((s) => (
                  <button key={s} role="radio" aria-checked={size === s} className={size === s ? 'on' : ''} onClick={() => setSize(s)}>{s}</button>
                ))}
              </div>
            </div>

            <div className="pd-buy">
              <div className="qty lg">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Less">−</button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="More">+</button>
              </div>
              <button className="btn btn-dark btn-lg pd-add" onClick={add} disabled={!p.inStock}>
                <Icon name="bag" size={18} /> {p.inStock ? `Add to bag · ${kes(p.price * qty)}` : 'Sold out'}
              </button>
            </div>
            <button className="btn btn-ghost pd-wa" onClick={wa} disabled={!p.inStock}><Icon name="whatsapp" size={17} /> Order this on WhatsApp</button>

            <ul className="pd-details">
              {p.details.map((d) => <li key={d}><Icon name="check" size={15} stroke={2.2} />{d}</li>)}
            </ul>
            <p className="mono pd-note">{shop.deliveryNote}</p>
          </Reveal>
        </div>
      </section>

      <section className="section pd-more">
        <div className="wrap pd-more-h">
          <div>
            <span className="mono">{shop.bundleTitle}</span>
            <h2>{shop.bundleNote}.</h2>
          </div>
          <button className="btn btn-dark btn-lg" onClick={lookAll}><Icon name="bag" size={18} /> Add the full look · save {shop.bundleDiscount}%</button>
        </div>
        <Rail label="More from the rail">
          {others.map((x, i) => <RailCard key={x.slug} product={x} index={i} />)}
        </Rail>
      </section>
      <BagDock side />
    </>
  )
}
