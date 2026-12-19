import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cart, findColor, useCart } from '../lib/cart.js'
import { kes } from '../lib/money.js'
import { Icon } from './ui.jsx'
import { flyToBag } from './Bag.jsx'

// ── colour helpers for the drawn (non-photo) products ──
const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const A = p(a), B = p(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

// Studio-style illustration for products that don't have a photo/3D render yet.
export function MerchArt({ type, hex = '#141414', label = 'NOX' }) {
  const base = hex, hi = mix(hex, '#ffffff', 0.28), lo = mix(hex, '#000000', 0.45)
  const ink = mix(hex, '#ffffff', 0.5) === hex ? '#111' : parseInt(hex.slice(1, 3), 16) > 150 ? '#141414' : '#f2f2f2'
  const id = `g${type}${hex.slice(1)}`
  return (
    <svg className="mart" viewBox="0 0 400 375" role="img" aria-label={`${label} ${type}`}>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor="#25252a" />
          <stop offset="1" stopColor="#0a0a0b" />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset=".55" stopColor={base} />
          <stop offset="1" stopColor={lo} />
        </linearGradient>
        <radialGradient id={`${id}s`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity=".7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="375" fill={`url(#${id}bg)`} />
      <text x="200" y="215" textAnchor="middle" fontSize="150" fontWeight="800" fill="#fff" opacity=".035" fontFamily="Bricolage Grotesque Variable, sans-serif">NOX</text>
      <ellipse cx="200" cy="318" rx="150" ry="26" fill="none" stroke="#fff" strokeOpacity=".08" />
      <ellipse cx="200" cy="318" rx="100" ry="16" fill="none" stroke="#fff" strokeOpacity=".06" />
      <ellipse cx="200" cy="310" rx="95" ry="14" fill={`url(#${id}s)`} />
      <g className="mart-obj">
        {type === 'beanie' && (
          <>
            <path d="M92 218 C88 120 140 66 200 66 C260 66 312 120 308 218 Z" fill={`url(#${id}b)`} />
            {Array.from({ length: 15 }, (_, i) => (
              <path key={i} d={`M${108 + i * 13.5} 214 C${112 + i * 12.5} 150 ${150 + i * 7} 90 200 72`} fill="none" stroke={lo} strokeOpacity=".28" strokeWidth="2" />
            ))}
            <rect x="82" y="204" width="236" height="62" rx="16" fill={`url(#${id}b)`} />
            {Array.from({ length: 5 }, (_, i) => (
              <line key={i} x1="90" x2="310" y1={214 + i * 11} y2={214 + i * 11} stroke={lo} strokeOpacity=".3" strokeWidth="2" />
            ))}
            <rect x="172" y="224" width="56" height="22" rx="3" fill={ink} opacity=".92" />
            <text x="200" y="240" textAnchor="middle" fontSize="13" fontWeight="800" fill={base} fontFamily="Bricolage Grotesque Variable, sans-serif" letterSpacing="2">NOX</text>
          </>
        )}
        {type === 'hat' && (
          <>
            <ellipse cx="200" cy="232" rx="160" ry="30" fill={lo} />
            <path d="M104 226 C100 140 142 98 200 98 C258 98 300 140 296 226 C260 244 140 244 104 226 Z" fill={`url(#${id}b)`} />
            <path d="M200 100 V238" stroke={lo} strokeOpacity=".35" strokeWidth="2" />
            <path d="M150 112 C165 180 168 214 160 236 M250 112 C235 180 232 214 240 236" fill="none" stroke={lo} strokeOpacity=".3" strokeWidth="2" />
            <ellipse cx="200" cy="236" rx="170" ry="26" fill={`url(#${id}b)`} />
            <ellipse cx="200" cy="236" rx="170" ry="26" fill="none" stroke={ink} strokeOpacity=".25" strokeDasharray="4 5" />
            <text x="200" y="196" textAnchor="middle" fontSize="38" fontWeight="800" fill={ink} fontFamily="Bricolage Grotesque Variable, sans-serif" letterSpacing="3">NOX</text>
          </>
        )}
        {type === 'fanny' && (
          <>
            <path d="M40 176 C40 150 60 140 80 146 L320 146 C340 140 360 150 360 176 L360 206 C360 232 340 240 320 236 L80 236 C60 240 40 232 40 206 Z" fill={lo} />
            <rect x="92" y="122" width="216" height="140" rx="62" fill={`url(#${id}b)`} />
            <path d="M118 158 C160 140 240 140 282 158" fill="none" stroke={ink} strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
            <rect x="262" y="152" width="14" height="22" rx="4" fill={ink} opacity=".85" />
            <rect x="124" y="190" width="152" height="52" rx="26" fill="none" stroke={lo} strokeOpacity=".45" strokeWidth="2" />
            <text x="200" y="222" textAnchor="middle" fontSize="30" fontWeight="800" fill={ink} fontFamily="Bricolage Grotesque Variable, sans-serif" letterSpacing="3">NOX</text>
            <rect x="82" y="168" width="22" height="30" rx="6" fill={ink} opacity=".7" />
            <rect x="296" y="168" width="22" height="30" rx="6" fill={ink} opacity=".7" />
          </>
        )}
        {!['beanie', 'hat', 'fanny'].includes(type) && (
          <text x="200" y="210" textAnchor="middle" fontSize="64" fontWeight="800" fill={ink} fontFamily="Bricolage Grotesque Variable, sans-serif">NOX</text>
        )}
      </g>
    </svg>
  )
}

// Product picture (3D render photo, or drawn art when there are no images).
export function MerchPic({ product, colorId, frame = 0, alt }) {
  const c = findColor(product, colorId)
  const src = c?.images?.[frame]
  if (src) return <img src={src} alt={alt || `${product.name} in ${c.label}`} loading="lazy" draggable="false" />
  return <MerchArt type={product.type} hex={c?.hex} label={product.name} />
}

export function Hanger() {
  return (
    <svg className="hanger" viewBox="0 0 120 56" width="120" height="56" aria-hidden="true">
      <path d="M60 36 V26 C60 20 67 18 67 12 A7 7 0 1 0 53 12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M60 36 L10 51 Q5 53 10 54 H110 Q115 53 110 51 Z" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  )
}

// One garment hanging from the rail.
export function RailCard({ product, index = 0, compact = false }) {
  const [ci, setCi] = useState(0)
  const [pick, setPick] = useState(false)
  const [gone, setGone] = useState(false)
  const c = product.colors[ci] || product.colors[0]
  const one = product.sizes.length <= 1
  const add = (size, el) => {
    setPick(false)
    flyToBag(el, { onLift: () => setGone(true), onLand: () => setTimeout(() => setGone(false), 500) })
    cart.add(product.slug, c.id, size)
  }
  return (
    <li className={`rail-item ${compact ? 'is-compact' : ''}`} style={{ '--i': index }}>
      <div className={`swing ${gone ? 'is-gone' : ''}`}>
        {!c.hung && <Hanger />}
        <article className="rcard" data-fly>
          {product.badge && <span className="rbadge mono">{product.badge}</span>}
          {!product.inStock && <span className="rbadge sold mono">Sold out</span>}
          <Link to={`/shop/${product.slug}`} className="rcard-media" aria-label={`View ${product.name}`}>
            <span className="pic a"><MerchPic product={product} colorId={c.id} frame={0} /></span>
            {c.images?.[1] && <span className="pic b"><MerchPic product={product} colorId={c.id} frame={1} /></span>}
          </Link>
          <div className="rcard-info">
            <Link to={`/shop/${product.slug}`}><h3>{product.name}</h3></Link>
            <b>{kes(product.price)}</b>
          </div>
          <div className="rcard-row">
            <div className="swatches" role="group" aria-label="Colour">
              {product.colors.map((k, i) => (
                <button key={k.id} type="button" className={i === ci ? 'on' : ''} style={{ '--sw': k.hex }} aria-label={k.label} title={k.label} onClick={() => setCi(i)} />
              ))}
            </div>
            <button
              type="button"
              className="rcard-add"
              disabled={!product.inStock}
              onClick={(e) => (one ? add(product.sizes[0] || 'One size', e.currentTarget.closest('[data-fly]')) : setPick((v) => !v))}
            >
              <Icon name="bag" size={15} /> {one ? 'Add' : pick ? 'Close' : 'Add'}
            </button>
          </div>
          {pick && (
            <div className="sizepick" role="group" aria-label="Choose a size">
              <span className="mono">Size</span>
              {product.sizes.map((s) => (
                <button key={s} type="button" onClick={(e) => add(s, e.currentTarget.closest('[data-fly]'))}>{s}</button>
              ))}
            </div>
          )}
        </article>
      </div>
    </li>
  )
}
