import { Link } from 'react-router-dom'
import { findColor } from '../lib/cart.js'
import { kes } from '../lib/money.js'
import { isHead, thumb } from '../lib/merchTypes.js'

// One real product photo. Garments are 720x900 (they hang from a hook that is part of the photo);
// headwear is 720x630 and sits on a shelf. Nothing is ever drawn on top of a photo.
export function MerchPic({ product, colorId, small = false, alt, eager = false, sizes = '(max-width: 700px) 50vw, 25vw' }) {
  const c = findColor(product, colorId)
  const src = c?.images?.[0]
  if (!src) return <span className="mpic-empty" aria-hidden="true" />
  return (
    <img
      src={small ? thumb(src) : src}
      srcSet={small || thumb(src) === src ? undefined : `${thumb(src)} 360w, ${src} 720w`}
      sizes={small ? undefined : sizes}
      alt={alt || `${product.name} in ${c.label}`}
      width={720}
      height={isHead(product.type) ? 630 : 900}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
    />
  )
}

// One piece on the home-page wall: garments hang from the rail (the hook is in the photo), headwear sits on the shelf.
export function WallItem({ product, colorId, index = 0 }) {
  const head = isHead(product.type)
  const c = findColor(product, colorId)
  if (!c) return null
  return (
    <li className={`wi ${head ? 'is-head' : 'is-wear'}`} style={{ '--i': index }}>
      <Link to={`/shop/${product.slug}?c=${c.id}`} aria-label={`${product.name}, ${c.label}`}>
        <span className="wi-pic">
          <span className="wi-sway"><MerchPic product={product} colorId={c.id} sizes="(max-width: 560px) 60vw, (max-width: 1100px) 28vw, 20vw" /></span>
        </span>
        <span className="wi-meta">
          <b>{product.name}</b>
          <small className="mono">{c.label} · {kes(product.price)}</small>
        </span>
      </Link>
    </li>
  )
}
