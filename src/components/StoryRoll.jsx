import { useEffect, useRef } from 'react'
import { story } from '../story.js'
import { createScene, clamp, lerp, sstep } from '../lib/scene.js'
const GLOW = [
  [200, 125, 45],
  [190, 112, 40],
  [160, 110, 36],
  [140, 118, 40],
  [124, 124, 46],
]
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const BASE = Math.floor(Math.min(...story.map((s) => s.year)) / 10) * 10
const strip20 = [...DIGITS, ...DIGITS]

export default function StoryRoll() {
  const sec = useRef(null)
  const tl = useRef(null)
  const view = useRef(null)
  const dot = useRef(null)
  const tens = useRef(null)
  const units = useRef(null)
  const range = useRef(null)
  const num = useRef(null)
  const bar = useRef(null)
  const cv = useRef(null)
  const items = useRef([])
  const yr = useRef(null)

  useEffect(() => {
    const n = story.length
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let offs = []
    let anchor = 0
    let idx = -1
    let p = 0
    const ctx = cv.current.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const dust = Array.from({ length: 70 }, (_, i) => {
      const r = (k) => {
        const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453
        return x - Math.floor(x)
      }
      return { x: r(1), y: r(2), s: 0.4 + r(3) * 1.4, a: r(4) * 6.28, v: 0.00005 + r(5) * 0.00012, l: r(6) > 0.7 }
    })

    const measure = () => {
      offs = items.current.map((e) => (e ? e.offsetTop : 0))
      const h = view.current.clientHeight
      anchor = window.innerWidth < 860 ? h * 0.18 : h * 0.36
      cv.current.width = cv.current.clientWidth * dpr
      cv.current.height = cv.current.clientHeight * dpr
    }

    const update = (pp) => {
      const u = clamp((pp - 0.06) / 0.88) * n
      let c = 0
      for (let b = 1; b < n; b++) c += sstep(b - 0.13, b + 0.13, u)
      const fl = Math.floor(c)
      const ce = Math.min(n - 1, fl + 1)
      const fr = c - fl
      const yf = lerp(story[fl].year, story[ce].year, fr)
      const rel = yf - BASE
      const uPos = rel
      const carry = sstep(9, 10, ((rel % 10) + 10) % 10)
      const tensIdx = Math.floor(rel / 10) + carry
      const tensDigit = (BASE / 10) % 10 + tensIdx
      units.current.style.transform = `translateY(${-uPos * 0.95}em)`
      tens.current.style.transform = `translateY(${-tensDigit * 0.95}em)`
      // odometer feel: digits blur a little while they are between two numbers, so a half-rolled digit reads as motion and not as a glitch
      const fu = Math.abs(uPos - Math.round(uPos))
      const ft = Math.abs(tensDigit - Math.round(tensDigit))
      units.current.style.filter = fu > 0.02 ? `blur(${(Math.min(fu, 0.5) * 7).toFixed(1)}px)` : 'none'
      tens.current.style.filter = ft > 0.02 ? `blur(${(Math.min(ft, 0.5) * 7).toFixed(1)}px)` : 'none'
      const ty = lerp(offs[fl] || 0, offs[ce] || 0, fr)
      tl.current.style.transform = `translate3d(0,${(anchor - ty).toFixed(1)}px,0)`
      dot.current.style.top = anchor + 8 + 'px'
      items.current.forEach((el, i) => {
        if (el) el.style.opacity = (0.3 + 0.7 * (1 - clamp(Math.abs(i - c) * 1.4))).toFixed(2)
      })
      const k = Math.round(c)
      if (k !== idx) {
        idx = k
        range.current.textContent = story[k].range
        num.current.textContent = String(k + 1).padStart(2, '0')
        yr.current.setAttribute('aria-label', String(story[k].year))
      }
      bar.current.style.width = (c / (n - 1)) * 100 + '%'
      const gi = Math.min(Math.floor(c), GLOW.length - 1)
      const gj = Math.min(gi + 1, GLOW.length - 1)
      const gf = c - Math.floor(c)
      sec.current.style.setProperty('--glow', GLOW[gi].map((v, j) => Math.round(lerp(v, GLOW[gj][j], gf))).join(','))
    }

    const draw = () => {
      const w = cv.current.width
      const h = cv.current.height
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = 'rgba(255,226,170,.55)'
      ctx.strokeStyle = 'rgba(255,226,170,.28)'
      dust.forEach((d) => {
        d.x = (d.x + Math.cos(d.a) * d.v + 1) % 1
        d.y = (d.y + Math.sin(d.a) * d.v + 1) % 1
        const x = d.x * w
        const y = d.y * h
        if (d.l) {
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + Math.cos(d.a) * 10 * dpr, y + Math.sin(d.a) * 10 * dpr)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(x, y, d.s * dpr, 0, 6.28)
          ctx.fill()
        }
      })
    }

    // dust drifts on its own clock (cheap, 30fps, only while the section is on screen)
    let dustRaf = 0
    let dustOn = false
    let last = 0
    const dustLoop = (t) => {
      dustRaf = 0
      if (!dustOn) return
      if (t - last > 33) {
        last = t
        draw()
      }
      dustRaf = requestAnimationFrame(dustLoop)
    }
    const io = new IntersectionObserver(([e]) => {
      dustOn = e.isIntersecting && !reduce
      if (dustOn && !dustRaf) dustRaf = requestAnimationFrame(dustLoop)
    })
    io.observe(sec.current)
    const scene = createScene(sec.current, { update: (q) => { p = q; update(q) }, onResize: measure, damp: 0.18 })
    return () => {
      scene.destroy()
      io.disconnect()
      cancelAnimationFrame(dustRaf)
    }
  }, [])

  const first = String(story[0].year)
  return (
    <section className="story dark" id="story" ref={sec} aria-label="Our story">
      <div className="story-stage">
        <canvas className="dust" ref={cv} aria-hidden="true" />
        <div className="wrap story-in">
          <div className="story-l">
            <p className="mono story-eb">Our story</p>
            <h2 className="story-h">
              Let’s go back <span className="script">in time.</span>
            </h2>
            <div className="year" ref={yr} role="img" aria-label={first}>
              <span className="yd">{first[0]}</span>
              <span className="yd">{first[1]}</span>
              <span className="rl">
                <span className="st" ref={tens}>
                  {DIGITS.map((d) => (
                    <b key={d}>{d}</b>
                  ))}
                </span>
              </span>
              <span className="rl">
                <span className="st" ref={units}>
                  {strip20.map((d, i) => (
                    <b key={i}>{d}</b>
                  ))}
                </span>
              </span>
            </div>
            <p className="mono story-range" ref={range}>
              {story[0].range}
            </p>
            <div className="sprog mono">
              <b ref={num}>01</b>
              <span>/ {String(story.length).padStart(2, '0')}</span>
              <i>
                <u ref={bar} />
              </i>
            </div>
          </div>
          <div className="story-r">
            <div className="tl-view" ref={view}>
              <div className="tl-line" />
              <i className="tl-dot" ref={dot} />
              <div className="tl-list" ref={tl}>
                {story.map((s, i) => (
                  <div className="tli" key={s.year} ref={(el) => (items.current[i] = el)}>
                    <p className="mono">{s.range}</p>
                    <h3>{s.title}</h3>
                    <div className="org">{s.org}</div>
                    {s.pts.map((t) => (
                      <p className="pt" key={t}>
                        {t}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
