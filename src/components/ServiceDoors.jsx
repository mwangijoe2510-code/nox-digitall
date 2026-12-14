import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { services } from '../data.js'
import { Icon } from './ui.jsx'

// Your nine services, grouped behind four doors. Scroll to walk past them; click one to step inside.
const DOORS = [
  {
    id: 'web',
    color: '#2f5597',
    plate: ['WEB', '& STORES'],
    title: 'Websites & Stores',
    line: 'Sites and shops that turn visitors into customers',
    slugs: ['web-design', 'ecommerce', 'maintenance'],
  },
  {
    id: 'systems',
    color: '#554e6b',
    plate: ['SYSTEMS', '& APPS'],
    title: 'Systems & Apps',
    line: 'Software that runs the way your business runs',
    slugs: ['pos-systems', 'mobile-apps'],
  },
  {
    id: 'brand',
    color: '#8bb79a',
    plate: ['BRAND', '& CONTENT'],
    title: 'Brand & Content',
    line: 'A look and a voice people remember',
    slugs: ['branding', 'content'],
  },
  {
    id: 'growth',
    color: '#cf5b22',
    plate: ['SEARCH', '& GROWTH'],
    title: 'Search & Growth',
    line: 'Be found on Google, then be chosen',
    slugs: ['seo', 'digital-marketing'],
  },
].map((d) => ({ ...d, items: d.slugs.map((s) => services.find((x) => x.slug === s)).filter(Boolean) }))

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export default function ServiceDoors() {
  const navigate = useNavigate()
  const sec = useRef(null)
  const stage = useRef(null)
  const cam = useRef(null)
  const floor = useRef(null)
  const title = useRef(null)
  const doorEls = useRef([])
  const infoEls = useRef([])
  const chip = useRef(null)
  const st = useRef({ G: {}, p: 0, entering: false, o: 1, c: 0 })

  useEffect(() => {
    const S = st.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const measure = () => {
      const stg = stage.current
      if (!stg) return
      const W = stg.clientWidth
      const H = stg.clientHeight
      const desk = W >= 860
      const dwF = Math.min((H * (desk ? 0.56 : 0.4)) / 2.15, W * (desk ? 0.2 : 0.42))
      const dwO = Math.min(W * (desk ? 0.2 : 0.215), (H * 0.62) / 2.15)
      S.G = {
        W, H, desk, dwF, dhF: dwF * 2.15, dwO, sO: dwO / dwF,
        fx: desk ? W * 0.27 : W / 2,
        floorF: desk ? H * 0.88 : H * 0.62,
        floorO: desk ? H * 0.9 : H * 0.68,
      }
      stg.style.setProperty('--dw', dwF + 'px')
    }
    const update = (p) => {
      const G = S.G
      if (!G.W || S.entering) return
      const o = 1 - sstep(0.03, 0.09, p) + sstep(0.93, 0.98, p)
      const u = clamp((p - 0.1) / 0.8) * (DOORS.length)
      let c = 0
      for (let b = 1; b < DOORS.length; b++) c += sstep(b - 0.17, b + 0.17, u)
      const fy = lerp(G.floorF, G.floorO, o)
      if (floor.current) floor.current.style.top = fy + 'px'
      doorEls.current.forEach((d, i) => {
        if (!d) return
        const dist = Math.abs(i - c)
        const xf = G.fx + (i - c) * G.dwF * 1.5
        const sf = lerp(1, 0.8, Math.min(dist, 1))
        const of = lerp(1, 0.07, clamp(dist * 1.5))
        const xo = G.W / 2 + (i - (DOORS.length - 1) / 2) * G.dwO * 1.16
        const x = lerp(xf, xo, o)
        const s = lerp(sf, G.sO, o)
        d.style.transform = `translate3d(${x - G.dwF / 2}px,${fy - G.dhF}px,0) scale(${s})`
        d.style.opacity = lerp(of, 1, o).toFixed(3)
        d.style.setProperty('--inv', (1 / s).toFixed(3))
        d.style.pointerEvents = o > 0.55 || dist < 0.45 ? 'auto' : 'none'
        d.dataset.dist = dist.toFixed(2)
        d.dataset.o = o.toFixed(2)
        d.classList.toggle('is-focus', dist < 0.35 && o < 0.5)
      })
      infoEls.current.forEach((el, i) => {
        if (!el) return
        const w = 1 - clamp(Math.abs(i - c) * 2.2)
        const vis = w * (1 - clamp(o * 2.5))
        const left = G.desk ? G.fx + G.dwF / 2 + 56 : 16
        const top = G.desk ? fy - G.dhF * 0.7 : fy + 22
        const wd = G.desk ? Math.min(460, G.W - left - 24) : G.W - 32
        el.style.left = left + 'px'
        el.style.top = top + 'px'
        el.style.width = wd + 'px'
        el.style.opacity = vis.toFixed(3)
        el.style.pointerEvents = vis > 0.6 ? 'auto' : 'none'
        el.style.transform = `translate3d(0,${((i - c) * 14).toFixed(1)}px,0)`
        el.style.filter = vis > 0.98 ? 'none' : `blur(${((1 - w) * 6).toFixed(1)}px)`
      })
      if (title.current) title.current.style.opacity = (1 - sstep(0, 0.5, o)).toFixed(3)
      S.o = o
      S.c = c
    }
    measure()
    let raf = 0
    const frame = () => {
      const s = sec.current
      if (s) {
        const r = s.getBoundingClientRect()
        const vh = window.innerHeight
        if (r.bottom > -vh && r.top < vh * 1.5) {
          const t = clamp(-r.top / (r.height - vh))
          S.p += (t - S.p) * (reduce ? 1 : 0.14)
          if (Math.abs(t - S.p) < 0.0004) S.p = t
          update(S.p)
        }
      }
      raf = requestAnimationFrame(frame)
    }
    S.p = 0
    raf = requestAnimationFrame(frame)
    const onResize = () => {
      measure()
      update(S.p)
    }
    window.addEventListener('resize', onResize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const scrollToDoor = (i) => {
    const s = sec.current
    const p = 0.1 + (0.8 * (i + 0.5)) / DOORS.length
    window.scrollTo({ top: s.offsetTop + p * (s.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }

  const enter = async (i) => {
    const S = st.current
    if (S.entering) return
    S.entering = true
    chip.current?.classList.remove('on')
    const d = doorEls.current[i]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const r = d.getBoundingClientRect()
    const sr = stage.current.getBoundingClientRect()
    d.classList.add('open')
    stage.current.classList.add('entering')
    const cm = cam.current
    cm.style.transformOrigin = `${r.left + r.width / 2 - sr.left}px ${r.top + r.height * 0.55 - sr.top}px`
    cm.style.transition = reduce ? 'none' : 'transform 1.15s cubic-bezier(.65,0,.35,1)'
    const wait = (ms) => new Promise((res) => setTimeout(res, ms))
    await wait(reduce ? 30 : 150)
    cm.style.transform = reduce ? 'none' : 'scale(5.5)'
    await wait(reduce ? 30 : 850)
    stage.current.classList.add('blackout')
    await wait(reduce ? 30 : 380)
    navigate(`/services#${DOORS[i].slugs[0]}`)
  }

  const onClick = (i) => {
    const d = doorEls.current[i]
    if (+d.dataset.o > 0.55 || +d.dataset.dist < 0.45) enter(i)
    else scrollToDoor(i)
  }

  const onMove = (e, i) => {
    if (e.pointerType !== 'mouse' || !chip.current) return
    chip.current.style.transform = `translate(${e.clientX + 14}px,${e.clientY + 14}px)`
    chip.current.classList.toggle('on', doorEls.current[i].style.pointerEvents === 'auto' && !st.current.entering)
  }

  return (
    <section className="doors dark" id="doors" ref={sec} aria-label="Our services">
      <div className="doors-stage" ref={stage}>
        <h2 className="doors-title h2" ref={title}>
          Magic happens
          <br />
          <span className="dim">behind the doors.</span>
        </h2>

        <div className="doors-cam" ref={cam}>
          <div className="doors-floor" ref={floor} />
          {DOORS.map((d, i) => (
            <button
              key={d.id}
              type="button"
              className="door"
              ref={(el) => (doorEls.current[i] = el)}
              style={{ '--dc': d.color }}
              aria-label={`Enter ${d.title}`}
              onClick={() => onClick(i)}
              onPointerMove={(e) => onMove(e, i)}
              onPointerLeave={() => chip.current?.classList.remove('on')}
            >
              <span className="arch">
                <span className="opening">
                  <span className="room" />
                  <span className="leaf">
                    <span className="plate">
                      <b>{d.plate[0]}</b>
                      <b>{d.plate[1]}</b>
                    </span>
                    <span className="handle" />
                    <span className="keyh" />
                  </span>
                </span>
              </span>
              <span className="enter-chip">Click to enter</span>
            </button>
          ))}
        </div>

        {DOORS.map((d, i) => (
          <div className="dinfo" key={d.id} ref={(el) => (infoEls.current[i] = el)}>
            <h3>{d.title}</h3>
            <p className="mono">{d.line}</p>
            <ul>
              {d.items.map((s) => (
                <li key={s.slug}>
                  <Link to={`/services#${s.slug}`}>
                    <i className="ck" />
                    <span>
                      <b>{s.title}</b>
                      <small>{s.text}</small>
                    </span>
                    <Icon name="arrowUR" size={16} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="chip" ref={chip}>
        Click to enter
      </div>
    </section>
  )
}
