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

// A phone: black bezel, island, status bar, home bar. Everything inside is sized in cqw, so it scales with the phone.
function Phone({ children, net = '', dark = false, tilt = 0 }) {
  return (
    <div className="ph" style={{ '--tilt': tilt + 'deg' }}>
      <div className={'ph-screen' + (dark ? ' dark' : '')}>
        <i className="ph-island" />
        <div className="ph-status">
          <b>9:41</b>
          <span>
            {net ? <em>{net}</em> : null}
            <i className="sig"><u /><u /><u /><u /></i>
            <i className="bat" />
          </span>
        </div>
        {children}
        <i className="ph-home" />
      </div>
    </div>
  )
}

function Chat() {
  return (
    <div className="s-wa">
      <header>
        <svg viewBox="0 0 24 24" className="bk"><path d="M15 5l-7 7 7 7" /></svg>
        <i className="av">N</i>
        <div><b>NOX Digital</b><small>online</small></div>
      </header>
      <div className="wa-body">
        <span className="wa-day">Today</span>
        <p className="m me" style={{ '--d': '.3s' }}>Hi! I need a website for my hardware shop, with M-Pesa 🙏</p>
        <p className="m them" style={{ '--d': '1.3s' }}>Karibu! We build those every week. Mobile-first, ready in about 2 weeks.</p>
        <p className="m them" style={{ '--d': '2.2s' }}>Here is your quotation. The deposit is paid by M-Pesa.</p>
        <div className="m them file" style={{ '--d': '3.1s' }}>
          <span className="pdf">PDF</span>
          <div><b>Quotation NOX-QTE-1042.pdf</b><small>Website + M-Pesa · 1 page</small></div>
        </div>
        <p className="m me" style={{ '--d': '4.1s' }}>Sawa, let's go ✓✓</p>
        <p className="m them" style={{ '--d': '5s' }}>Asante! Sending the till number now.</p>
      </div>
      <footer className="wa-in"><span>Message</span><i><svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 17-3-7z" /></svg></i></footer>
    </div>
  )
}
function Mpesa() {
  return (
    <div className="s-mp">
      <header><svg viewBox="0 0 24 24" className="bk"><path d="M15 5l-7 7 7 7" /></svg><i className="av">M</i><div><b>MPESA</b><small>Messages</small></div></header>
      <div className="mp-thread">
        <p className="sk" style={{ width: '64%' }} /><p className="sk" style={{ width: '48%' }} />
        <div className="mp-msg">
          <span className="mp-ok"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" /></svg></span>
          <p><b>Confirmed.</b> KES 15,000.00 paid to <b>NOX DIGITAL</b> as the deposit for your website.</p>
          <small>Sample message</small>
        </div>
      </div>
      <div className="mp-scrim" />
      <div className="mp-dialog">
        <h5>M-PESA</h5>
        <p>Pay <b>NOX DIGITAL</b><br /><strong>KES 15,000.00</strong></p>
        <small>Enter M-PESA PIN</small>
        <div className="mp-pin">{[0, 1, 2, 3].map((k) => <i key={k} style={{ '--k': k }} />)}</div>
        <div className="mp-btns"><u>Cancel</u><u>OK</u></div>
      </div>
    </div>
  )
}
function Speed() {
  return (
    <div className="s-sp">
      <div className="sp-url"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg><span>noxdigital.co.ke</span><i className="sp-load" /></div>
      <div className="sp-page"><i className="h" /><i className="l1" /><i className="l2" /><i className="b" /><div className="sp-tiles"><i /><i /><i /><i /></div></div>
      <div className="sp-card">
        <div className="sp-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="50" className="v" /></svg><b>1.1<em>s</em></b></div>
        <div className="sp-bars">
          <div><span>Typical heavy site</span><b>6.8s</b><i className="slow" style={{ '--w': '100%' }} /></div>
          <div><span>NOX build</span><b>1.1s</b><i className="fast" style={{ '--w': '17%' }} /></div>
        </div>
        <small>Illustrative, on a 3G connection</small>
      </div>
    </div>
  )
}
function Local() {
  return (
    <div className="s-lc">
      <div className="lc-map"><i className="r1" /><i className="r2" /><i className="r3" /><i className="r4" /><span className="pin p1"><Icon name="pin" size={20} stroke={2} /></span><span className="pin p2"><Icon name="pin" size={34} stroke={2} /></span><span className="pin p3"><Icon name="pin" size={20} stroke={2} /></span></div>
      <div className="lc-q"><Icon name="search" size={14} /><span>web designer in Eldoret</span></div>
      <div className="lc-sheet">
        <i className="grab" />
        <b>NOX Digital</b>
        <span>Websites, POS, branding &amp; ICT · <em>Open now</em></span>
        <div><u className="on">Call</u><u>Directions</u><u>WhatsApp</u></div>
      </div>
    </div>
  )
}
const BODY = { whatsapp: Chat, bolt: Mpesa, globe: Speed, pin: Local }
const NET = { globe: '3G' }

function Tile({ f, i }) {
  const [ref, seen] = useSeen()
  const Body = BODY[f.icon] || Chat
  return (
    <Reveal className={`kn-ph-w t${i + 1}${seen ? ' seen' : ''}`} delay={i * 0.07}>
      <figure ref={ref} className="kn-ph">
        <Phone net={NET[f.icon]} dark={f.icon === 'whatsapp' || f.icon === 'bolt'}><Body /></Phone>
        <figcaption>
          <span className="kn-ic"><Icon name={f.icon} size={20} stroke={1.7} /></span>
          <div><b>{f.title}</b><small>{f.text}</small></div>
        </figcaption>
      </figure>
    </Reveal>
  )
}

/* ── before / after: the same business on a phone ── */
function Old() {
  return (
    <div className="kb kb-old">
      <div className="kbo-banner">WELCOME!!! WELCOME!!! WELCOME!!!</div>
      <div className="kbo-nav"><u>HOME</u><u>ABOUT US</u><u>OUR PRODUCTS</u><u>GALLERY</u><u>NEWS</u><u>LINKS</u><u>GUESTBOOK</u></div>
      <h4>WELCOME TO OUR WEBSITE</h4>
      <div className="kbo-cols">
        <div><i /><i /><i /><i /></div>
        <p>We are a company that sells many things. Please read below about our company history and our many products and services for you. We are the best. Please read more below. Please read more below.</p>
      </div>
      <div className="kbo-pop"><b>×</b> SUBSCRIBE TO OUR NEWSLETTER!</div>
      <div className="kbo-boxes"><i /><i /><i /><i /><i /><i /><i /><i /></div>
      <small>Visitors left… the phone number is on page 4.</small>
    </div>
  )
}
function New() {
  return (
    <div className="kb kb-new">
      <div className="kbn-nav"><b>NOX</b><span className="kbn-menu"><i /><i /></span></div>
      <div className="kbn-hero">
        <span className="kbn-tag">Eldoret · Kenya</span>
        <h4>Your business, <u>online</u> and open 24/7.</h4>
        <p>Websites, shops and systems that bring you customers. Pay by M-Pesa.</p>
        <div className="kbn-btns"><span className="p">WhatsApp us</span><span className="s">See our work</span></div>
      </div>
      <div className="kbn-row">{['Websites', 'POS systems', 'Branding'].map((n) => <div key={n}><i /><b>{n}</b></div>)}</div>
      <div className="kbn-trust"><span>M-Pesa</span><span>WhatsApp</span><span>Fast on mobile</span></div>
      <div className="kbn-bar"><span>Order on WhatsApp</span></div>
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

        <div className="kn-phones">{feats.map((f, i) => <Tile key={f.title} f={f} i={i} />)}</div>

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
            <div className="kn-ba-stage">
              <Phone><BeforeAfter before={<Old />} after={<New />} labels={['Before', 'After']} /></Phone>
            </div>
            <p className="mono ba-cap">Illustrative · drag to compare</p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
