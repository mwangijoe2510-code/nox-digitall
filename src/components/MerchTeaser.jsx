import { Link } from 'react-router-dom'
import { products, shop } from '../merch.js'
import { Icon, Reveal } from './ui.jsx'
import { WallItem } from './Merch.jsx'
import { Head } from './shared.jsx'
import { isHead } from '../lib/merchTypes.js'

// Home page: a small wall. Three garments on the rail, four hats on two shelves.
const WEAR = [['nox-hoodie', 'black'], ['nox-quarter-zip', 'cream'], ['nox-polo', 'white']]
const HATS = [['nox-cap', 'black'], ['nox-trucker', 'bw'], ['nox-beanie', 'white'], ['nox-bucket-hat', 'black']]
const pick = (list, fallback) => {
  const out = list.map(([slug, color]) => ({ p: products.find((x) => x.slug === slug), color })).filter((x) => x.p)
  if (out.length >= fallback.n) return out.slice(0, fallback.n)
  const used = new Set(out.map((x) => x.p.slug))
  for (const p of products.filter(fallback.test)) if (out.length < fallback.n && !used.has(p.slug)) out.push({ p, color: p.colors[0]?.id })
  return out
}

export default function MerchTeaser() {
  const wear = pick(WEAR, { n: 3, test: (p) => !isHead(p.type) })
  const hats = pick(HATS, { n: 4, test: (p) => isHead(p.type) })
  return (
    <section className="section merch-teaser">
      <div className="wrap">
        <Head label={shop.eyebrow} num="NEW" lede={shop.lede}>
          Wear
          <br />
          <span className="dim">the studio.</span>
        </Head>
        <div className="mt-wall">
          <ul className="mt-rail" aria-label="On the rail">
            {wear.map((x, i) => <WallItem key={x.p.slug} product={x.p} colorId={x.color} index={i} />)}
          </ul>
          <div className="mt-shelves" aria-label="On the shelf">
            <ul className="mt-shelf">{hats.slice(0, 2).map((x, i) => <WallItem key={x.p.slug} product={x.p} colorId={x.color} index={i + 3} />)}</ul>
            <ul className="mt-shelf">{hats.slice(2, 4).map((x, i) => <WallItem key={x.p.slug} product={x.p} colorId={x.color} index={i + 5} />)}</ul>
          </div>
        </div>
        <Reveal className="center-row">
          <Link to="/shop" className="btn btn-dark btn-lg">Open the shop <Icon name="arrow" size={18} /></Link>
        </Reveal>
      </div>
    </section>
  )
}
