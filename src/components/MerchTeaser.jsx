import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { products, shop } from '../merch.js'
import { Icon, Reveal } from './ui.jsx'
import { MerchPic } from './Merch.jsx'
import { Head } from './shared.jsx'
import { isHead } from '../lib/merchTypes.js'
import { kes } from '../lib/money.js'

// Home page: the whole range on show. Every product, one photo each, with colour dots that swap the photo.
const HERO = { 'nox-hoodie': 'black', 'nox-quarter-zip': 'cream', 'nox-polo': 'white', 'nox-cap': 'black', 'nox-trucker': 'bw', 'nox-beanie': 'white', 'nox-bucket-hat': 'black' }
const useCols = (wear) => {
  const [w, setW] = useState(() => (typeof innerWidth === 'undefined' ? 1280 : innerWidth))
  useEffect(() => { const f = () => setW(innerWidth); addEventListener('resize', f); return () => removeEventListener('resize', f) }, [])
  return wear ? (w > 1000 ? 4 : w > 640 ? 3 : 2) : (w > 1000 ? 4 : w > 640 ? 4 : 2)
}

function Card({ p, index }) {
  const [cid, setCid] = useState(() => (p.colors.some((c) => c.id === HERO[p.slug]) ? HERO[p.slug] : p.colors[0]?.id))
  const c = p.colors.find((x) => x.id === cid) || p.colors[0]
  if (!c) return null
  const head = isHead(p.type)
  return (
    <li className={`wi ${head ? 'is-head' : 'is-wear'}`} style={{ '--i': index }}>
      <Link className="wi-link" to={`/shop/${p.slug}?c=${c.id}`} aria-label={`${p.name}, ${c.label}`}>
        <span className="wi-pic">
          <span className="wi-sway"><MerchPic key={c.id} product={p} colorId={c.id} eager={index < 4} sizes="(max-width: 640px) 46vw, (max-width: 1000px) 28vw, 20vw" /></span>
        </span>
      </Link>
      <span className="wi-meta">
        <b>{p.name}</b>
        <small className="mono">{c.label} · {kes(p.price)}</small>
      </span>
      {p.colors.length > 1 ? (
        <span className="wi-dots" role="group" aria-label={`${p.name} colours`}>
          {p.colors.map((x) => <button key={x.id} type="button" className={x.id === c.id ? 'on' : ''} style={{ background: x.hex }} aria-label={x.label} aria-pressed={x.id === c.id} onClick={() => setCid(x.id)} />)}
        </span>
      ) : null}
    </li>
  )
}

function Block({ list, head, label, start }) {
  const per = useCols(!head)
  const rows = []
  for (let i = 0; i < list.length; i += per) rows.push(list.slice(i, i + per))
  const colours = list.reduce((n, p) => n + p.colors.length, 0)
  return (
    <div className="mt-blk" aria-label={label}>
      <p className="mt-cap mono">{label} · {list.length} styles · {colours} colours<i /></p>
      <div className={'mt-rows ' + (head ? 'is-head' : 'is-wear')}>
        {rows.map((row, r) => (
          <ul className="mt-row" key={r} style={{ '--n': per, '--miss': per - row.length }}>
            {row.map((p, k) => <Card key={p.slug} p={p} index={start + r * per + k} />)}
          </ul>
        ))}
      </div>
    </div>
  )
}

export default function MerchTeaser() {
  const wear = products.filter((p) => !isHead(p.type))
  const hats = products.filter((p) => isHead(p.type))
  return (
    <section className="section merch-teaser">
      <div className="wrap">
        <Head label={shop.eyebrow} num="NEW" lede={shop.lede}>
          Wear
          <br />
          <span className="dim">the studio.</span>
        </Head>
        <div className="mt-wall">
          <Block list={wear} label="On the rail" start={0} />
          <Block list={hats} head label="On the shelf" start={wear.length} />
        </div>
        <Reveal className="center-row">
          <Link to="/shop" className="btn btn-dark btn-lg">Open the shop <Icon name="arrow" size={18} /></Link>
        </Reveal>
      </div>
    </section>
  )
}
