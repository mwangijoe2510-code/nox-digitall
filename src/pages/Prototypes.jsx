import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CTA, PageHero, useDocTitle } from '../components/shared.jsx'
import { Icon, Reveal } from '../components/ui.jsx'
import { brand } from '../data.js'

const PROTOS = [
  {
    id: 'pos', name: 'NOX POS', tag: 'Point of sale', file: '/downloads/nox-pos-prototype.html', dl: 'nox-pos-prototype.html',
    lede: 'A working till for a shop. Ring up sales, take cash, M-Pesa (simulated) or card, print a receipt and watch stock and reports update.',
    points: ['Product grid with categories, search and barcode entry', 'Discounts, 16% VAT and change calculator', 'Receipts you can print, sales history and voids', 'Stock editing with low-stock alerts', 'Daily report, 7-day chart and CSV export', 'Phone-friendly with a slide-up cart'],
    start: 'Tap a few products, press Charge, then open Report and press “Add sample history”.',
  },
  {
    id: 'site', name: 'Business website', tag: 'Website with ordering', file: '/downloads/nox-business-website-prototype.html', dl: 'nox-business-website-prototype.html',
    lede: 'A small-business website that sells. A clear homepage, a filterable menu, a cart, and orders that arrive on WhatsApp.',
    points: ['Fast one-page layout that works on any phone', 'Filterable catalogue with an order basket', 'One-tap ordering through WhatsApp', 'Contact form, opening hours and map-ready details', 'Day and night themes', 'Plain HTML, CSS and JavaScript: easy to edit'],
    start: 'Add a few items, open the basket and press “Send order on WhatsApp”.',
  },
]

function Frame({ p }) {
  const [dev, setDev] = useState(p.id === 'pos' ? 'desktop' : 'phone')
  const [key, setKey] = useState(0)
  return (
    <div className="pt-stage">
      <div className="pt-bar">
        <div className="pt-seg" role="tablist" aria-label="Device">
          {['desktop', 'tablet', 'phone'].map((d) => (
            <button key={d} role="tab" aria-selected={dev === d} className={dev === d ? 'on' : ''} onClick={() => setDev(d)}>{d}</button>
          ))}
        </div>
        <button className="pt-reload" onClick={() => setKey((k) => k + 1)} aria-label="Reload preview">↻ Reload</button>
      </div>
      <div className={'pt-device ' + dev}>
        <div className="pt-notch" aria-hidden="true" />
        <iframe key={key} title={p.name + ' live preview'} src={p.file} loading="lazy" />
      </div>
    </div>
  )
}

export default function Prototypes() {
  useDocTitle('Prototypes')
  return (
    <>
      <PageHero kicker="Prototypes" bgText="TRY IT" title="Try it. Then download it." lede="Working prototypes of what we build. Use them right here in a phone or desktop frame, then download the files and play with them on your own computer.">
        <div className="phero-actions"><a className="btn btn-light btn-lg" href="#pos"><Icon name="arrow" size={18} /> Open the POS</a><a className="btn btn-outline-light btn-lg" href="#site">See the website</a></div>
      </PageHero>

      {PROTOS.map((p, i) => (
        <section className={'section pt-sec' + (i % 2 ? ' alt' : '')} id={p.id} key={p.id}>
          <div className="wrap pt-grid">
            <Reveal className="pt-copy">
              <span className="mono pt-tag">{p.tag} · prototype</span>
              <h2 className="h2">{p.name}</h2>
              <p className="pt-lede">{p.lede}</p>
              <ul className="pt-points">{p.points.map((x) => <li key={x}><Icon name="check" size={16} stroke={2.4} /> {x}</li>)}</ul>
              <p className="pt-start"><b>Try this:</b> {p.start}</p>
              <div className="pt-actions">
                <a className="btn btn-dark btn-lg" href={p.file} download={p.dl}><Icon name="arrow" size={18} /> Download prototype</a>
                <a className="btn btn-ghost btn-lg" href={p.file} target="_blank" rel="noreferrer">Open full screen</a>
              </div>
              <p className="pt-note mono">One HTML file · works offline · double-click to open · saves data only in your browser</p>
            </Reveal>
            <Reveal delay={0.1} className="pt-view"><Frame p={p} /></Reveal>
          </div>
        </section>
      ))}

      <section className="section pt-how">
        <div className="wrap">
          <h2 className="h2">From prototype to your business</h2>
          <div className="pt-steps">
            {[['Tell us what you sell', 'Products, how you take payment, how many branches or staff.'], ['We tailor it', 'Your products, your branding, your M-Pesa and receipt format.'], ['Real storage and logins', 'A real database, user accounts, backups and reports for the owner.'], ['Launch and support', 'Training for your team and help whenever you need it.']].map(([t, d], n) => (
              <div className="pt-step" key={t}><span className="mono">0{n + 1}</span><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
          <p className="pt-disc">These prototypes keep everything in your own browser and simulate M-Pesa and card payments. The production versions we build connect to real payment providers and a secure database.</p>
          <div className="pt-actions"><Link to="/contact" className="btn btn-dark btn-lg">Talk to us <Icon name="arrow" size={18} /></Link><a className="btn btn-ghost btn-lg" href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a></div>
        </div>
      </section>
      <CTA />
    </>
  )
}
