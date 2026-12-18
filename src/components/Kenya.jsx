import { useEffect, useRef, useState } from 'react'
import { Head } from './shared.jsx'
import { Icon, Reveal } from './ui.jsx'
import BeforeAfter from './BeforeAfter.jsx'
import { kenyaFeatures } from '../data.js'

// adds `seen` once a card scrolls into view so its animation starts when people can see it
function useSeen() {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return setSeen(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function Chat() {
  return (
    <div className="kn-chat">
      <div className="kc-h"><i>N</i><div><b>NOX Digital</b><small>typing…</small></div></div>
      <div className="kc-body">
        <p className="m me" style={{ '--d': '.2s' }}>Hi! I need a website for my hardware shop, with M-Pesa 🙏</p>
        <p className="m them" style={{ '--d': '1.3s' }}>Karibu! 🙌 We build those every week. Mobile-first, ready in about 2 weeks.</p>
        <div className="m quote" style={{ '--d': '2.4s' }}><span>Quotation NOX-QTE-1042</span><b>Website + M-Pesa</b><em>PDF sent ✓</em></div>
        <p className="m me" style={{ '--d': '3.5s' }}>Sawa, let's go ✅</p>
      </div>
    </div>
  )
}
function Mpesa() {
  return (
    <div className="kn-mp">
      <div className="mp-h">M-PESA</div>
      <div className="mp-b">
        <span className="mp-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" /></svg></span>
        <p><b>Confirmed.</b> KES 15,000.00 paid to <b>NOX DIGITAL</b> as the deposit for your website.</p>
        <small className="mono">Sample message</small>
      </div>
    </div>
  )
}
function Speed() {
  return (
    <div className="kn-sp">
      <div className="sp-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="50" className="v" /></svg><b>1.1<em>s</em></b></div>
      <div className="sp-bars">
        <div><span>Typical heavy site</span><i className="slow" style={{ '--w': '100%' }} /><b>6.8s</b></div>
        <div><span>NOX build</span><i className="fast" style={{ '--w': '17%' }} /><b>1.1s</b></div>
        <small className="mono">Illustrative, on a 3G connection</small>
      </div>
    </div>
  )
}
function Local() {
  return (
    <div className="kn-lc">
      <div className="lc-q"><Icon name="search" size={15} /><span>web designer in Eldoret</span></div>
      <div className="lc-map"><i className="r1" /><i className="r2" /><i className="r3" /><span className="pin p1"><Icon name="pin" size={20} stroke={2} /></span><span className="pin p2"><Icon name="pin" size={30} stroke={2} /></span><span className="pin p3"><Icon name="pin" size={20} stroke={2} /></span></div>
      <div className="lc-card"><b>NOX Digital</b><span>Websites, POS, branding & ICT · <em>Open now</em></span><div><u>Call</u><u>Directions</u><u>WhatsApp</u></div></div>
    </div>
  )
}
const BODY = { whatsapp: Chat, bolt: Mpesa, globe: Speed, pin: Local }

function Tile({ f, i }) {
  const [ref, seen] = useSeen()
  const Body = BODY[f.icon] || Chat
  return (
    <Reveal className={`kn-tile t${i + 1}${seen ? ' seen' : ''}`} delay={i * 0.07}>
      <div ref={ref} className="kn-tile-in">
        <header><span className="kn-ic"><Icon name={f.icon} size={22} stroke={1.6} /></span><div><b>{f.title}</b><small>{f.text}</small></div></header>
        <div className="kn-demo"><Body /></div>
      </div>
    </Reveal>
  )
}

/* ── before / after, drawn with the site's own theme colours ── */
function Old() {
  return (
    <div className="kb kb-old">
      <div className="kbo-banner">WELCOME!!! WELCOME!!! WELCOME!!! WELCOME!!!</div>
      <div className="kbo-nav"><u>HOME</u><u>ABOUT US</u><u>OUR PRODUCTS</u><u>GALLERY</u><u>NEWS</u><u>LINKS</u></div>
      <h4>WELCOME TO OUR WEBSITE</h4>
      <div className="kbo-cols">
        <div><i /><i /><i /><i /></div>
        <p>We are a company that sells many things. Please read below about our company history and our many products and services for you. We are the best. Please read more below. Please read more below.</p>
      </div>
      <div className="kbo-pop"><b>×</b> SUBSCRIBE TO OUR NEWSLETTER!</div>
      <div className="kbo-boxes"><i /><i /><i /><i /><i /><i /></div>
      <small>Visitors left… the phone number is on page 4.</small>
    </div>
  )
}
function New() {
  return (
    <div className="kb kb-new">
      <div className="kbn-nav"><b>NOX<i /></b><span>Services</span><span>Work</span><span>Pricing</span><em>WhatsApp us</em></div>
      <div className="kbn-hero">
        <div>
          <span className="kbn-tag">Eldoret · Kenya</span>
          <h4>Your business, <u>online</u> and open 24/7.</h4>
          <p>Websites, shops and systems that bring you customers. Pay by M-Pesa.</p>
          <div className="kbn-btns"><span className="p">Start a project →</span><span className="s">See our work</span></div>
        </div>
        <div className="kbn-art"><i /><i /><i /></div>
      </div>
      <div className="kbn-row">{['Websites', 'POS systems', 'Branding'].map((n) => <div key={n}><i /><b>{n}</b></div>)}</div>
      <div className="kbn-trust"><span>M-Pesa</span><span>WhatsApp</span><span>Fast on mobile</span></div>
    </div>
  )
}

export default function Kenya() {
  const feats = kenyaFeatures
  return (
    <section className="section kenya kn3">
      <div className="wrap">
        <Head label="Built for Kenya" num="05" lede="Global design standards, local know-how. We build around how your customers really search, pay and talk to you.">
          Designed for
          <br />
          <span className="dim">real Kenyan customers.</span>
        </Head>

        <div className="kn-bento">{feats.map((f, i) => <Tile key={f.title} f={f} i={i} />)}</div>

        <Reveal className="kn-ba">
          <div className="kn-ba-copy">
            <span className="mono">Before / after</span>
            <h3>Same business. A very different first impression.</h3>
            <p>Drag the handle. Left is the cluttered site most visitors give up on. Right is a focused one that turns a visit into an enquiry.</p>
            <ul>
              <li><Icon name="check" size={16} stroke={2.4} /> One clear message in five seconds</li>
              <li><Icon name="check" size={16} stroke={2.4} /> WhatsApp and M-Pesa within thumb reach</li>
              <li><Icon name="check" size={16} stroke={2.4} /> Light pages that load fast on mobile data</li>
            </ul>
          </div>
          <div className="kn-ba-view">
            <BeforeAfter before={<Old />} after={<New />} labels={['Before', 'After']} />
            <p className="mono ba-cap">Illustrative · drag to compare</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
