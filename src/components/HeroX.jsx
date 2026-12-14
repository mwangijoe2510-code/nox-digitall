import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { marquee, projects, stats } from '../data.js'
import { Counter, Icon } from './ui.jsx'
import { BrowserFrame, ProjectVisual } from './SiteMock.jsx'

const word = {
  hidden: { y: '110%' },
  show: (i) => ({ y: 0, transition: { duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: 0.15 + i * 0.12 } }),
}

const ROLES = ['Websites', 'Online stores', 'POS systems', 'Mobile apps', 'Brands']

// Spiral-notepad tag: the top page flips away to reveal the next one.
function FlipPad() {
  const [i, setI] = useState(0)
  const [flip, setFlip] = useState(false)
  const n = ROLES.length

  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return
      setFlip(true)
      setTimeout(() => {
        setI((x) => (x + 1) % n)
        setFlip(false)
      }, 720)
    }, 2800)
    return () => clearInterval(id)
  }, [n])

  const longest = ROLES.reduce((a, b) => (b.length > a.length ? b : a), '')
  return (
    <span className="padwrap" aria-label={`We build ${ROLES[i]}`}>
      <span className="rings" aria-hidden="true">
        {Array.from({ length: 11 }).map((_, k) => (
          <i key={k} />
        ))}
      </span>
      <span className="pad" aria-hidden="true">
        <span className="sz">{longest}</span>
        <span className="pg nxt">{ROLES[(i + 1) % n]}</span>
        <span className={`pg cur ${flip ? 'flipping' : ''}`}>{ROLES[i]}</span>
      </span>
      <span className="cnt mono" aria-hidden="true">
        {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
      </span>
    </span>
  )
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () =>
      setT(
        new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: 'numeric', minute: '2-digit', hour12: true })
          .format(new Date())
          .replace(/\s/g, '')
          .toLowerCase()
      )
    f()
    const id = setInterval(f, 20000)
    return () => clearInterval(id)
  }, [])
  return <span className="hx-clock mono">Eldoret · {t}</span>
}

const CHIPS = [
  { icon: 'bolt', t: 'M-Pesa ready', c: 'c1' },
  { icon: 'whatsapp', t: 'WhatsApp orders', c: 'c2' },
  { icon: 'globe', t: 'Fast on 3G / 4G', c: 'c3' },
]

export default function HeroX({ ready }) {
  const root = useRef(null)
  const state = ready ? 'show' : 'hidden'
  const feat = projects.filter((p) => p.featured).slice(0, 3)

  const onMove = (e) => {
    const r = root.current?.getBoundingClientRect()
    if (!r) return
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    const s = root.current.style
    s.setProperty('--sx', x + 'px')
    s.setProperty('--sy', y + 'px')
    s.setProperty('--mx', (x / r.width - 0.5).toFixed(3))
    s.setProperty('--my', (y / r.height - 0.5).toFixed(3))
  }

  return (
    <section id="home" className="hero hx" ref={root} onMouseMove={onMove}>
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-giant">NOX</span>
        <span className="hx-orb hx-orb-a" />
        <span className="hx-orb hx-orb-b" />
      </div>

      <div className="wrap hx-grid">
        <div className="hx-copy">
          <motion.div
            className="hx-eyebrow mono"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ delay: 0.1 }}
          >
            <span className="hx-live" /> Digital studio · Eldoret, Kenya <i /> <Clock />
          </motion.div>

          <h1 className="hx-title">
            <span className="line">
              <motion.span variants={word} initial="hidden" animate={state} custom={0}>
                Your Vision.
              </motion.span>
            </span>
            <span className="line">
              <motion.span variants={word} initial="hidden" animate={state} custom={1}>
                Our <span className="underbrush">Digital</span>
              </motion.span>
            </span>
            <span className="line">
              <motion.span variants={word} initial="hidden" animate={state} custom={2}>
                Solutions.
              </motion.span>
            </span>
          </h1>

          <motion.div
            className="hx-build"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.65, duration: 0.8 }}
          >
            <span className="hx-we">We build</span>
            <FlipPad />
          </motion.div>

          <motion.p
            className="hero-lede"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.78, duration: 0.8 }}
          >
            Websites, brands and digital systems for businesses that want to grow. Over 10 years of turning ideas into
            results across Kenya.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.9, duration: 0.8 }}
          >
            <Link to="/contact" className="btn btn-light btn-lg">
              Start a project <Icon name="arrow" size={18} />
            </Link>
            <Link to="/work" className="btn btn-outline-light btn-lg">
              See our work
            </Link>
          </motion.div>
        </div>

        <motion.div
          className="hx-stage"
          initial={{ opacity: 0, y: 60 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.35, duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <div className="hx-scene">
            {feat.map((p, i) => (
              <Link key={p.slug} to={`/work/${p.slug}`} className={`hx-win hx-w${i + 1}`} aria-label={`${p.name} case study`}>
                <div className="hx-float" style={{ '--d': `${i * 1.3}s` }}>
                  <BrowserFrame host={p.host}>
                    <ProjectVisual project={p} />
                  </BrowserFrame>
                  <span className="hx-tag mono">{p.name}</span>
                </div>
              </Link>
            ))}
            {CHIPS.map((c) => (
              <span key={c.t} className={`hx-chip ${c.c}`}>
                <Icon name={c.icon} size={16} /> {c.t}
              </span>
            ))}
            <div className="years" aria-label="Over 10 years of experience">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <defs>
                  <path id="circ2" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
                </defs>
                <text>
                  <textPath href="#circ2" textLength="290" lengthAdjust="spacing">
                    YEARS OF DIGITAL CRAFT · YEARS OF DIGITAL CRAFT ·
                  </textPath>
                </text>
              </svg>
              <b>10+</b>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="wrap hero-stats">
        {stats.map((s) => (
          <div key={s.l} className="hstat">
            <div className="hstat-n">
              <Counter to={s.n} suffix={s.s} />
            </div>
            <div className="hstat-l mono">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((m, k) => (
            <span key={k}>
              {m}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
