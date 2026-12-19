import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CTA, PageHero, useDocTitle } from '../components/shared.jsx'
import { Icon, Reveal } from '../components/ui.jsx'
import { brand } from '../data.js'
import { POS_DEMOS, SITE_DEMOS, ZIPS, downloadFile } from '../lib/prototypes.js'

const VW = { desktop: 1280, tablet: 820, phone: 390 }

function Screen({ src, dev, title, reloadKey }) {
  const ref = useRef(null)
  const [box, setBox] = useState({ w: 600, h: 400 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setBox({ w: el.clientWidth || 600, h: el.clientHeight || 400 })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [dev])
  const vw = VW[dev]
  const scale = Math.min(1, box.w / vw)
  return (
    <div className="pt-screen" ref={ref}>
      <iframe
        key={src + reloadKey}
        title={title}
        src={src}
        loading="lazy"
        style={{ width: vw + 'px', height: Math.ceil(box.h / scale) + 'px', transform: `scale(${scale})` }}
      />
    </div>
  )
}

function DlButton({ file, name, label, className = 'btn btn-dark btn-lg' }) {
  const [st, setSt] = useState('idle')
  const go = async () => {
    setSt('busy')
    const r = await downloadFile(file, name)
    setSt(r.ok ? 'done' : 'fallback')
    setTimeout(() => setSt('idle'), 5000)
  }
  return (
    <span className="pt-dlwrap">
      <button className={className} onClick={go} disabled={st === 'busy'} type="button">
        <Icon name={st === 'done' ? 'check' : 'arrow'} size={18} /> {st === 'busy' ? 'Preparing…' : st === 'done' ? 'Downloaded' : label}
      </button>
      <span className="pt-dlmsg mono" role="status" aria-live="polite">
        {st === 'done' && 'Saved to your Downloads folder. Double-click it to open.'}
        {st === 'fallback' && 'Your browser opened the file instead. Use Save page as… to keep it.'}
      </span>
    </span>
  )
}

function Lab({ id, kicker, title, intro, demos, zip, alt }) {
  const initial = (() => {
    try { const q = new URLSearchParams(window.location.search).get(id); if (q && demos.some((d) => d.id === q)) return q } catch (e) { /* ignore */ }
    return demos[0].id
  })()
  const [sel, setSel] = useState(initial)
  const d = demos.find((x) => x.id === sel)
  const [dev, setDev] = useState(d.device || 'desktop')
  const [key, setKey] = useState(0)
  const pick = (x) => { setSel(x.id); setDev(x.device || 'desktop'); setKey(0) }
  return (
    <section className={'section pt-sec' + (alt ? ' alt' : '')} id={id}>
      <div className="wrap">
        <Reveal>
          <span className="mono pt-tag">{kicker}</span>
          <h2 className="h2 pt-h">{title}</h2>
          <p className="pt-lede">{intro}</p>
        </Reveal>
        <div className="pt-pick" role="tablist" aria-label={title}>
          {demos.map((x) => (
            <button key={x.id} role="tab" aria-selected={sel === x.id} className={'pt-card' + (sel === x.id ? ' on' : '')} style={{ '--pc': x.accent }} onClick={() => pick(x)} type="button">
              <span className="pt-emo" aria-hidden="true">{x.emoji}</span>
              <b>{x.name}</b>
              <small>{x.tag}</small>
            </button>
          ))}
        </div>
        <div className="pt-grid pt-lab" key={sel}>
          <div className="pt-copy">
            <h3 className="pt-name"><span aria-hidden="true">{d.emoji}</span> {d.name}</h3>
            <p className="pt-lede">{d.lede}</p>
            <ul className="pt-points">{d.points.map((x) => <li key={x}><Icon name="check" size={16} stroke={2.4} /> {x}</li>)}</ul>
            <p className="pt-start"><b>Try this:</b> {d.start}</p>
            <div className="pt-actions">
              <DlButton file={d.file} name={d.dl} label="Download this demo" />
              <a className="btn btn-ghost btn-lg" href={d.file} target="_blank" rel="noreferrer">Open full screen</a>
            </div>
            <p className="pt-note mono">One HTML file · works offline · double-click to open · saves only in your browser</p>
          </div>
          <div className="pt-view">
            <div className="pt-stage">
              <div className="pt-bar">
                <div className="pt-seg" role="tablist" aria-label="Device">
                  {['desktop', 'tablet', 'phone'].map((v) => (
                    <button key={v} role="tab" aria-selected={dev === v} className={dev === v ? 'on' : ''} onClick={() => setDev(v)} type="button">{v}</button>
                  ))}
                </div>
                <button className="pt-reload" onClick={() => setKey((k) => k + 1)} aria-label="Reload preview" type="button">↻ Reload</button>
              </div>
              <div className={'pt-device ' + dev}>
                <div className="pt-notch" aria-hidden="true" />
                <Screen src={d.file} dev={dev} title={d.name + ' live preview'} reloadKey={key} />
              </div>
            </div>
          </div>
        </div>
        <div className="pt-all">
          <DlButton file={zip.file} name={zip.dl} label={zip.label} className="btn btn-ghost btn-lg" />
        </div>
      </div>
    </section>
  )
}

export default function Prototypes() {
  useDocTitle('Prototypes')
  return (
    <>
      <PageHero kicker="Prototypes" bgText="TRY IT" title="Try it. Then download it." lede="Working prototypes of what we build: six different point-of-sale systems and five business websites. Use each one here in a phone, tablet or desktop frame, then download the file and play with it on your own computer.">
        <div className="phero-actions"><a className="btn btn-light btn-lg" href="#pos"><Icon name="arrow" size={18} /> Point of sale demos</a><a className="btn btn-outline-light btn-lg" href="#sites">Website demos</a></div>
      </PageHero>

      <Lab id="pos" kicker="Point of sale · 6 prototypes" title="Pick the till that looks like your business"
        intro="Every business sells differently, so each demo has its own workflow: queues, credit, tables, bookings, expiry dates or sizes. All of them take payments (simulated), print receipts and keep a report."
        demos={POS_DEMOS} zip={ZIPS.pos} />
      <Lab id="sites" kicker="Business websites · 5 prototypes" title="Websites that do something for the business"
        intro="Not just pretty pages. These demos take orders, bookings, viewings and sign-ups, and hand them to the owner on WhatsApp."
        demos={SITE_DEMOS} zip={ZIPS.sites} alt />

      <section className="section pt-how">
        <div className="wrap">
          <h2 className="h2">From prototype to your business</h2>
          <div className="pt-steps">
            {[['Tell us what you sell', 'Products, how you take payment, how many branches or staff.'], ['We tailor it', 'Your products, your branding, your M-Pesa and receipt format.'], ['Real storage and logins', 'A real database, user accounts, backups and reports for the owner.'], ['Launch and support', 'Training for your team and help whenever you need it.']].map(([t, d], n) => (
              <div className="pt-step" key={t}><span className="mono">0{n + 1}</span><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
          <p className="pt-disc">These prototypes keep everything in your own browser and simulate M-Pesa, card and insurance payments. The production versions we build connect to real payment providers and a secure database.</p>
          <div className="pt-actions"><Link to="/contact" className="btn btn-dark btn-lg">Talk to us <Icon name="arrow" size={18} /></Link><a className="btn btn-ghost btn-lg" href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a></div>
        </div>
      </section>
      <CTA />
    </>
  )
}
