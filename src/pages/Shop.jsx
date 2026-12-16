import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { products, shop } from '../merch.js'
import { brand } from '../data.js'
import { waLink } from '../lib/money.js'
import { PageHero, useDocTitle } from '../components/shared.jsx'
import { Icon, Reveal } from '../components/ui.jsx'
import { RailCard } from '../components/Merch.jsx'
import { BagDock } from '../components/Bag.jsx'

const FILTERS = [
  { id: 'all', label: 'Everything', test: () => true },
  { id: 'hoodie', label: 'Hoodies', test: (p) => p.type === 'hoodie' },
  { id: 'tee', label: 'T-shirts', test: (p) => p.type === 'tee' },
  { id: 'head', label: 'Caps & hats', test: (p) => ['cap', 'hat', 'beanie'].includes(p.type) },
  { id: 'bag', label: 'Bags', test: (p) => p.type === 'fanny' },
]

// A rail you can drag, swipe, scroll or step through with the arrows.
export function Rail({ children, label = 'Merch rail' }) {
  const sc = useRef(null)
  const bar = useRef(null)
  const drag = useRef(null)
  const sync = () => {
    const el = sc.current
    if (!el || !bar.current) return
    const max = el.scrollWidth - el.clientWidth
    const p = max > 0 ? el.scrollLeft / max : 0
    const w = el.clientWidth / el.scrollWidth
    bar.current.style.width = Math.max(w, 0.08) * 100 + '%'
    bar.current.style.transform = `translateX(${p * (1 / Math.max(w, 0.08) - 1) * 100}%)`
    el.parentElement.classList.toggle('no-scroll', max < 8)
  }
  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  })
  const step = (d) => sc.current?.scrollBy({ left: d * Math.min(420, sc.current.clientWidth * 0.8), behavior: 'smooth' })
  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return
    drag.current = { x: e.clientX, l: sc.current.scrollLeft }
    sc.current.classList.add('drag')
  }
  const move = (e) => drag.current && (sc.current.scrollLeft = drag.current.l - (e.clientX - drag.current.x))
  const up = () => {
    drag.current = null
    sc.current?.classList.remove('drag')
  }
  return (
    <div className="rail" role="region" aria-label={label}>
      <div className="rail-scroll" ref={sc} onScroll={sync} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} tabIndex={0}>
        <ul className="rail-track">{children}</ul>
      </div>
      <div className="rail-ctl">
        <button onClick={() => step(-1)} aria-label="Scroll left"><Icon name="arrow" size={18} className="flip" /></button>
        <div className="rail-prog" aria-hidden="true"><i ref={bar} /></div>
        <button onClick={() => step(1)} aria-label="Scroll right"><Icon name="arrow" size={18} /></button>
      </div>
    </div>
  )
}

export default function Shop() {
  useDocTitle('Shop')
  const [f, setF] = useState('all')
  const list = products.filter(FILTERS.find((x) => x.id === f).test)
  return (
    <>
      <PageHero kicker={shop.eyebrow} title={shop.title} lede={shop.lede} bgText="MERCH">
        <div className="phero-actions">
          <a className="btn btn-light btn-lg" href="#rail">Browse the rail <Icon name="arrow" size={18} /></a>
          <a className="btn btn-outline-light btn-lg" href={waLink(brand.whatsapp, 'Hi NOX Digital! I want to order custom merch for my team.')} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" size={18} /> Custom team orders
          </a>
        </div>
      </PageHero>

      <section className="section rail-sec" id="rail">
        <div className="wrap">
          <div className="rail-top">
            <div className="shop-filters" role="tablist" aria-label="Filter products">
              {FILTERS.map((x) => (
                <button key={x.id} role="tab" aria-selected={f === x.id} className={f === x.id ? 'on' : ''} onClick={() => setF(x.id)}>{x.label}</button>
              ))}
            </div>
            <p className="mono rail-hint">{list.length} {list.length === 1 ? 'piece' : 'pieces'} · drag the rail →</p>
          </div>
        </div>
        <Rail>
          {list.map((p, i) => <RailCard key={p.slug + f} product={p} index={i} />)}
        </Rail>
        {list.length === 0 && <p className="wrap rail-empty">Nothing here yet. Check back soon.</p>}

        <div className="wrap">
          <Reveal className="look-banner">
            <div>
              <span className="mono">{shop.bundleTitle}</span>
              <h2>{shop.bundleNote}.</h2>
              <p>Put a hoodie, a tee and a cap in your bag and we take {shop.bundleDiscount}% off the set automatically.</p>
            </div>
            <Link to="/shop/nox-hoodie" className="btn btn-light btn-lg">Start with the hoodie <Icon name="arrow" size={18} /></Link>
          </Reveal>

          <div className="shop-perks">
            {[
              ['bolt', 'Fast delivery', shop.deliveryNote],
              ['shield', 'Quality you can feel', 'Heavyweight cotton, clean stitching and prints made to last wash after wash.'],
              ['users', 'Team & bulk orders', 'Branded merch for your staff, school or event. Tell us what you need on WhatsApp.'],
            ].map(([ic, t, d]) => (
              <div key={t}>
                <Icon name={ic} size={26} stroke={1.4} />
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <BagDock />
    </>
  )
}
