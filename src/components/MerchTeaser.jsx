import { Link } from 'react-router-dom'
import { products, shop } from '../merch.js'
import { Icon, Reveal } from './ui.jsx'
import { RailCard } from './Merch.jsx'
import { Head } from './shared.jsx'

// Home page strip: three pieces hanging on a short rail.
export default function MerchTeaser() {
  const feat = products.filter((p) => p.featured).slice(0, 3)
  return (
    <section className="section merch-teaser">
      <div className="wrap">
        <Head label={shop.eyebrow} num="NEW" lede={shop.lede}>
          Wear
          <br />
          <span className="dim">the studio.</span>
        </Head>
        <ul className="teaser-rail">
          {feat.map((p, i) => <RailCard key={p.slug} product={p} index={i} />)}
        </ul>
        <Reveal className="center-row">
          <Link to="/shop" className="btn btn-dark btn-lg">Open the shop <Icon name="arrow" size={18} /></Link>
        </Reveal>
      </div>
    </section>
  )
}
