import { useEffect, useRef, useState } from 'react'
import { Head } from './shared.jsx'
import { Icon, Reveal } from './ui.jsx'
import BeforeAfter from './BeforeAfter.jsx'
import { kenyaFeatures } from '../data.js'

/* ── phone screens: each shows one Kenyan-customer feature "live" ── */
function ScreenWhatsApp() {
  return (
    <div className="ks ks-wa">
      <div className="ks-wa-h"><i>N</i><div><b>NOX Fresh Farm</b><small>online</small></div></div>
      <div className="ks-wa-chat">
        <p className="m me" style={{ '--d': 0.2 }}>Hi! 2kg tomatoes + 1 sukuma. Deliver to Elgon View please 🙏</p>
        <p className="m them" style={{ '--d': 1.6 }}>Karibu! 🍅 That's <b>KES 380</b> + delivery KES 100.</p>
        <div className="m card" style={{ '--d': 2.8 }}><span>Order #1042</span><b>KES 480</b><em>Pay with M-Pesa</em></div>
        <p className="m me" style={{ '--d': 4.4 }}>Sent ✅</p>
        <p className="m them" style={{ '--d': 5.6 }}>Asante! On the way 🛵 ~25 min</p>
      </div>
      <div className="ks-wa-in"><span>Type a message</span><i /></div>
    </div>
  )
}
function ScreenMpesa() {
  return (
    <div className="ks ks-mp">
      <div className="ks-mp-top">M-PESA</div>
      <div className="ks-mp-body">
        <small>Pay to</small>
        <b>NOX FRESH FARM</b>
        <strong>KES 480.00</strong>
        <div className="ks-mp-pin"><span>Enter M-PESA PIN</span><div><i /><i /><i /><i /></div></div>
        <div className="ks-mp-ok"><span><Icon name="check" size={26} stroke={2.6} /></span><p>Confirmed. You have paid KES 480.00 to NOX FRESH FARM.</p></div>
        <div className="ks-mp-pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((k, i) => <u key={i}>{k}</u>)}</div>
      </div>
    </div>
  )
}
function ScreenSpeed() {
  return (
    <div className="ks ks-sp">
      <small className="mono">On a 3G connection</small>
      <div className="ks-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="50" className="v" /></svg><b>1.1<em>s</em></b></div>
      <div className="ks-bars">
        <div><span>Typical heavy site</span><i style={{ '--w': '100%' }} className="slow" /><b>6.8s</b></div>
        <div><span>NOX build</span><i style={{ '--w': '17%' }} className="fast" /><b>1.1s</b></div>
      </div>
      <div className="ks-skel"><i /><i /><i /></div>
      <small className="mono ks-note">Illustrative figures</small>
    </div>
  )
}
function ScreenLocal() {
  return (
    <div className="ks ks-lc">
      <div className="ks-lc-q"><Icon name="search" size={15} /><span>fresh produce near me Eldoret</span></div>
      <div className="ks-map">
        <i className="r1" /><i className="r2" /><i className="r3" />
        <span className="pin p1"><Icon name="pin" size={22} stroke={2} /></span>
        <span className="pin p2 on"><Icon name="pin" size={30} stroke={2} /></span>
        <span className="pin p3"><Icon name="pin" size={22} stroke={2} /></span>
      </div>
      <div className="ks-lc-card">
        <b>NOX Fresh Farm</b>
        <div className="mono"><span className="stars">★★★★★</span> 4.9 · Greengrocer</div>
        <p><em>Open now</em> · closes 8pm · Eldoret</p>
        <div className="ks-lc-btns"><span>Call</span><span>Directions</span><span>WhatsApp</span></div>
      </div>
      <small className="mono ks-note">Sample listing</small>
    </div>
  )
}
const SCREENS = { whatsapp: ScreenWhatsApp, bolt: ScreenMpesa, globe: ScreenSpeed, pin: ScreenLocal }

/* ── the cluttered "before" and focused "after" sites ── */
function Old() {
  return (
    <div className="kb kb-old">
      <div className="kbo-banner">WELCOME!!! WELCOME!!! WELCOME!!! WELCOME!!!</div>
      <div className="kbo-nav"><u>HOME</u><u>ABOUT US</u><u>OUR PRODUCTS</u><u>GALLERY</u><u>NEWS</u><u>CONTACT</u><u>LINKS</u></div>
      <h4>WELCOME TO OUR WEBSITE</h4>
      <div className="kbo-cols">
        <div><i /><i /><i /><i /></div>
        <p>We are a company that sells many things. Please read below about our company history and our many products and services for you. We have been in business for many years and we are the best. Please read more below. Please read more below. Please read more below.</p>
      </div>
      <div className="kbo-pop"><b>×</b> SUBSCRIBE TO OUR NEWSLETTER!</div>
      <div className="kbo-boxes"><i /><i /><i /><i /><i /><i /></div>
      <small>Visitors left… phone number is on page 4.</small>
    </div>
  )
}
function New() {
  return (
    <div className="kb kb-new">
      <div className="kbn-nav"><b>Fresh<span>Farm</span></b><span>Shop</span><span>About</span><em>WhatsApp us</em></div>
      <div className="kbn-hero">
        <div>
          <span className="kbn-tag">Eldoret · same-day delivery</span>
          <h4>Fresh produce,<br />delivered today.</h4>
          <p>Order in under a minute. Pay by M-Pesa.</p>
          <div className="kbn-btns"><span className="p">Order now →</span><span className="s">Call us</span></div>
        </div>
        <div className="kbn-art"><i /><i /><i /></div>
      </div>
      <div className="kbn-row">
        {['Tomatoes', 'Sukuma', 'Avocados'].map((n, i) => <div key={n}><i style={{ '--h': 20 + i * 45 }} /><b>{n}</b><span>KES {60 + i * 40}</span></div>)}
      </div>
      <div className="kbn-trust"><span>M-Pesa</span><span>WhatsApp</span><span>Free local delivery</span></div>
    </div>
  )
}

export default function Kenya() {
  const [on, setOn] = useState(0)
  const [auto, setAuto] = useState(true)
  const [run, setRun] = useState(0)
  const timer = useRef(null)
  const feats = kenyaFeatures
  useEffect(() => {
    if (!auto || !feats.length) return
    timer.current = setTimeout(() => setOn((o) => (o + 1) % feats.length), 7500)
    return () => clearTimeout(timer.current)
  }, [on, auto, feats.length, run])
  const pick = (i) => {
    setAuto(false)
    setOn(i)
    setRun((r) => r + 1)
  }
  const cur = feats[on] || feats[0]
  const Screen = SCREENS[cur?.icon] || ScreenWhatsApp

  return (
    <section className="section kenya kn2">
      <div className="wrap">
        <Head label="Built for Kenya" num="05" lede="Global design standards, local know-how. We build around how your customers really search, pay and talk to you.">
          Designed for
          <br />
          <span className="dim">real Kenyan customers.</span>
        </Head>

        <div className="kn-stage">
          <div className="kn-tabs" role="tablist" aria-label="Built for Kenya features">
            {feats.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06}>
                <button role="tab" aria-selected={on === i} className={`kn-tab ${on === i ? 'on' : ''}`} onClick={() => pick(i)} onMouseEnter={() => setAuto(false)}>
                  <span className="kn-ic"><Icon name={f.icon} size={24} stroke={1.5} /></span>
                  <span className="kn-tx"><b>{f.title}</b><small>{f.text}</small></span>
                  <i className="kn-bar"><u style={on === i && auto ? { animation: 'kn-fill 7.5s linear forwards' } : on === i ? { transform: 'scaleX(1)' } : undefined} key={on === i ? `${run}-${auto}` : 'x'} /></i>
                </button>
              </Reveal>
            ))}
          </div>

          <Reveal className="kn-phone-wrap" delay={0.1}>
            <div className="kn-glow" aria-hidden="true" />
            <div className="kn-phone" aria-live="polite">
              <span className="kn-notch" />
              <div className="kn-screen" key={`${on}-${run}`}><Screen /></div>
            </div>
            <span className="kn-chip c1 mono"><Icon name="whatsapp" size={14} /> Orders on WhatsApp</span>
            <span className="kn-chip c2 mono"><Icon name="bolt" size={14} /> Pay by M-Pesa</span>
          </Reveal>
        </div>

        <Reveal className="kn-ba">
          <div className="kn-ba-h">
            <div>
              <span className="mono">Before / after</span>
              <h3>Same business. Very different first impression.</h3>
            </div>
            <p>Drag the handle: left is the cluttered site most visitors give up on, right is a focused one that turns a visit into an order.</p>
          </div>
          <BeforeAfter before={<Old />} after={<New />} labels={['Before: cluttered', 'After: focused']} />
          <p className="mono ba-cap">Illustrative · drag to compare</p>
        </Reveal>
      </div>
    </section>
  )
}
