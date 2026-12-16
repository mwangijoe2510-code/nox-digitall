import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cart, useCart, buildOrderText, placeOrder } from '../lib/cart.js'
import { kes } from '../lib/money.js'
import { brand } from '../data.js'
import { shop } from '../merch.js'
import { Icon } from './ui.jsx'
import { MerchArt } from './Merch.jsx'

/* The "lift off the rail and drop into the bag" animation.
   A ghost copy of the product card lifts, tilts, arcs across the screen and shrinks into the bag. */
export function flyToBag(fromEl, { onLift, onLand } = {}) {
  const target = ['bag-dock', 'nav-bag'].map((id) => document.getElementById(id)).find((e) => e && e.getBoundingClientRect().width > 0)
  const bump = () => {
    ;['bag-dock', 'nav-bag'].forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      el.classList.remove('bump')
      void el.offsetWidth
      el.classList.add('bump')
    })
  }
  if (!fromEl || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onLift?.()
    bump()
    onLand?.()
    return
  }
  const r = fromEl.getBoundingClientRect()
  const t = target.getBoundingClientRect()
  const ghost = fromEl.cloneNode(true)
  ghost.removeAttribute('data-fly')
  ghost.classList.add('fly-ghost')
  Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' })
  document.body.appendChild(ghost)
  onLift?.()
  const dx = t.left + t.width / 2 - (r.left + r.width / 2)
  const dy = t.top + t.height * 0.35 - (r.top + r.height / 2)
  const anim = ghost.animate(
    [
      { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
      { offset: 0.2, transform: 'translate(0,-34px) rotate(-5deg) scale(1.06)', opacity: 1 },
      { offset: 0.62, transform: `translate(${dx * 0.55}px,${dy * 0.35 - 70}px) rotate(14deg) scale(.5)`, opacity: 1 },
      { offset: 1, transform: `translate(${dx}px,${dy}px) rotate(32deg) scale(.1)`, opacity: 0.85 },
    ],
    { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' },
  )
  anim.onfinish = () => {
    ghost.remove()
    bump()
    onLand?.()
  }
}

function BagSvg({ thumbs }) {
  return (
    <div className="bag-art">
      <div className="bag-peek">
        {thumbs.map((t, i) => (
          <span key={t.key} style={{ '--k': i }}>
            {t.img ? <img src={t.img} alt="" draggable="false" /> : <MerchArt type={t.type} hex={t.hex} />}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 160 150" className="bag-svg" aria-hidden="true">
        <defs>
          <linearGradient id="bagg" x1="0" x2="1">
            <stop offset="0" stopColor="#e9e4da" />
            <stop offset=".5" stopColor="#fbf8f2" />
            <stop offset="1" stopColor="#d9d3c7" />
          </linearGradient>
        </defs>
        <path d="M52 40 C52 6 108 6 108 40" fill="none" stroke="#2a1f4d" strokeWidth="5" strokeLinecap="round" opacity=".85" />
        <path d="M18 40 H142 L152 140 H8 Z" fill="url(#bagg)" />
        <path d="M18 40 H142" stroke="#00000022" strokeWidth="2" />
        <path d="M142 40 L152 140 H112 L128 40 Z" fill="#00000014" />
        <text x="80" y="92" textAnchor="middle" fontFamily="Bricolage Grotesque Variable, sans-serif" fontWeight="800" fontSize="30" letterSpacing="3" fill="#161616">NOX</text>
        <text x="80" y="110" textAnchor="middle" fontFamily="Space Mono, monospace" fontSize="8" letterSpacing="3" fill="#161616" opacity=".6">DIGITAL</text>
      </svg>
    </div>
  )
}

/* Paper bag standing on the "floor" of the shop. Items you add drop in and peek out of the top. */
export function BagDock({ side = false }) {
  const { items, count } = useCart()
  const thumbs = items.slice(-3).map((l) => ({ key: l.id, img: l.img, type: l.type, hex: l.colorObj?.hex }))
  return (
    <button id="bag-dock" className={`bag-dock ${side ? 'side' : ''}`} onClick={() => cart.open()} aria-label={`Open bag, ${count} items`}>
      <BagSvg thumbs={thumbs} />
      <span className="bag-floor" aria-hidden="true" />
      <span className="bag-count" key={count} data-n={count}>{count}</span>
      <span className="bag-label mono">{count ? 'View bag' : 'Your bag'}</span>
    </button>
  )
}

export function NavBag() {
  const { count } = useCart()
  return (
    <button id="nav-bag" className="nav-bag" onClick={() => cart.open()} aria-label={`Open bag, ${count} items`}>
      <Icon name="bag" size={19} />
      <span className="nb-count" key={count} data-n={count}>{count}</span>
    </button>
  )
}

export function CartDrawer() {
  const c = useCart()
  const { pathname } = useLocation()
  const [form, setForm] = useState({ name: '', phone: '', location: '', note: '' })
  const [done, setDone] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  useEffect(() => cart.close(), [pathname])
  useEffect(() => {
    if (!c.open) return
    const esc = (e) => e.key === 'Escape' && cart.close()
    window.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', esc)
      document.body.style.overflow = ''
    }
  }, [c.open])

  const submit = async (e) => {
    e.preventDefault()
    if (!c.items.length) return
    const order = await placeOrder(form)
    const url = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(buildOrderText({ ...order, items: order.items }))}`
    setDone({ order, url })
    cart.clear()
    window.open(url, '_blank', 'noopener')
  }

  return (
    <AnimatePresence>
      {c.open && (
        <>
          <motion.div className="drawer-scrim" data-no-patch initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.close()} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-label="Shopping bag"
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 36 }}
          >
            <header className="drawer-h">
              <h2>Your bag <span className="mono">{c.count} {c.count === 1 ? 'item' : 'items'}</span></h2>
              <button className="drawer-x" onClick={() => cart.close()} aria-label="Close bag"><Icon name="close" size={22} /></button>
            </header>

            {done ? (
              <div className="drawer-done">
                <div className="done-mark"><Icon name="check" size={34} stroke={2.4} /></div>
                <h3>Order {done.order.id} sent</h3>
                <p>WhatsApp should have opened with your order so we can confirm delivery and payment. If it did not, tap below.</p>
                <a className="btn btn-dark btn-lg" href={done.url} target="_blank" rel="noreferrer"><Icon name="whatsapp" size={18} /> Open WhatsApp</a>
                <button className="btn btn-ghost" onClick={() => setDone(null)}>Keep shopping</button>
              </div>
            ) : c.items.length === 0 ? (
              <div className="drawer-empty">
                <div className="bag-empty-art"><BagSvg thumbs={[]} /></div>
                <h3>Your bag is empty</h3>
                <p>Pull something off the rail and it will land here.</p>
                <Link to="/shop" className="btn btn-dark" onClick={() => cart.close()}>Visit the rail <Icon name="arrow" size={16} /></Link>
              </div>
            ) : (
              <form className="drawer-body" onSubmit={submit}>
                <ul className="dlines">
                  {c.items.map((l) => (
                    <li key={l.id}>
                      <div className="dl-img">{l.img ? <img src={l.img} alt="" /> : <MerchArt type={l.type} hex={l.colorObj?.hex} />}</div>
                      <div className="dl-txt">
                        <b>{l.name}</b>
                        <small className="mono">{l.colorObj?.label}{l.size && l.size !== 'One size' ? ` · ${l.size}` : ''}</small>
                        <div className="qty">
                          <button type="button" onClick={() => cart.setQty(l.id, l.qty - 1)} aria-label="Less">−</button>
                          <span>{l.qty}</span>
                          <button type="button" onClick={() => cart.setQty(l.id, l.qty + 1)} aria-label="More">+</button>
                          <button type="button" className="rm" onClick={() => cart.remove(l.id)}>Remove</button>
                        </div>
                      </div>
                      <b className="dl-price">{kes(l.price * l.qty)}</b>
                    </li>
                  ))}
                </ul>

                {c.bundle && c.discount > 0 && (
                  <p className="bundle-hit"><Icon name="star" size={16} /> {shop.bundleTitle}: you saved {kes(c.discount)}</p>
                )}
                <dl className="totals">
                  <div><dt>Subtotal</dt><dd>{kes(c.subtotal)}</dd></div>
                  {c.discount > 0 && <div className="save"><dt>Bundle saving</dt><dd>−{kes(c.discount)}</dd></div>}
                  <div className="tot"><dt>Total</dt><dd>{kes(c.total)}</dd></div>
                </dl>
                <p className="dnote mono">{shop.deliveryNote}</p>

                <div className="dform">
                  <label><span>Your name</span><input value={form.name} onChange={set('name')} placeholder="Jane Wanjiru" autoComplete="name" required /></label>
                  <label><span>Phone / WhatsApp</span><input value={form.phone} onChange={set('phone')} placeholder="07xx xxx xxx" inputMode="tel" autoComplete="tel" required /></label>
                  <label><span>Delivery location</span><input value={form.location} onChange={set('location')} placeholder="Town, estate or pickup" required /></label>
                  <label><span>Note (optional)</span><input value={form.note} onChange={set('note')} placeholder="Anything we should know?" /></label>
                </div>
                <button className="btn btn-dark btn-lg place" type="submit"><Icon name="whatsapp" size={18} /> Order on WhatsApp</button>
                <button type="button" className="clear mono" onClick={() => cart.clear()}>Empty bag</button>
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
