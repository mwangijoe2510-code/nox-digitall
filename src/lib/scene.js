// Shared engine for the scroll-driven sticky scenes (doors, story).
// - Reads layout ONCE (cached), never per frame, so scrolling never forces a reflow.
// - The rAF loop only runs while the scene is on screen AND still easing toward its target.
// - Progress is eased (lerp) so wheel notches and touch flings feel continuous, not stepped.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function createScene(sec, { update, onResize, damp = 0.16 }) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let top = 0
  let span = 1
  let vh = window.innerHeight
  let target = 0
  let p = 0
  let raf = 0
  let visible = false
  let dead = false

  const measure = () => {
    vh = window.innerHeight
    const r = sec.getBoundingClientRect()
    top = r.top + window.scrollY
    span = Math.max(1, r.height - vh)
    onResize && onResize()
    readTarget()
    p = target
    update(p)
  }
  const readTarget = () => {
    target = clamp((window.scrollY - top) / span)
  }
  const tick = () => {
    raf = 0
    if (dead) return
    const d = target - p
    p = reduce || Math.abs(d) < 0.0003 ? target : p + d * damp
    update(p)
    if (p !== target && visible) raf = requestAnimationFrame(tick)
  }
  const kick = () => {
    if (!raf && visible) raf = requestAnimationFrame(tick)
  }
  const onScroll = () => {
    readTarget()
    kick()
  }
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting
      if (visible) {
        readTarget()
        kick()
      }
    },
    { rootMargin: '25% 0px 25% 0px' },
  )
  io.observe(sec)
  window.addEventListener('scroll', onScroll, { passive: true })
  let rt = 0
  const onWin = () => {
    clearTimeout(rt)
    rt = setTimeout(measure, 120)
  }
  window.addEventListener('resize', onWin)
  // The page above this section can grow (images, fonts) — re-measure when the document height changes.
  let lastH = document.documentElement.scrollHeight
  const ro = new ResizeObserver(() => {
    const h = document.documentElement.scrollHeight
    if (h !== lastH) {
      lastH = h
      onWin()
    }
  })
  ro.observe(document.body)
  if (document.fonts?.ready) document.fonts.ready.then(onWin)
  measure()
  return {
    measure,
    get p() {
      return p
    },
    scrollToProgress(q, smooth = true) {
      window.scrollTo({ top: top + q * span, behavior: smooth ? 'smooth' : 'auto' })
    },
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      clearTimeout(rt)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onWin)
    },
  }
}
