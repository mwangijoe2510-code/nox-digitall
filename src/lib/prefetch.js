// Opens pages before the tap: when a pointer or finger lands on a link (or the link gets keyboard focus), that page's code starts downloading,
// so the click itself is instant. Each page is fetched once. Skipped on Data Saver and 2G.
const pages = [
  [/^\/about\/?$/, () => import('../pages/AboutPage.jsx')],
  [/^\/services\/?$/, () => import('../pages/ServicesPage.jsx')],
  [/^\/portfolio\/?$/, () => import('../pages/Portfolio.jsx')],
  [/^\/work\/?$/, () => import('../pages/Work.jsx')],
  [/^\/work\/[^/]+\/?$/, () => import('../pages/CaseStudy.jsx')],
  [/^\/journal\/?$/, () => import('../pages/Journal.jsx')],
  [/^\/journal\/[^/]+\/?$/, () => import('../pages/Post.jsx')],
  [/^\/contact\/?$/, () => import('../pages/Contact.jsx')],
  [/^\/pricing\/?$/, () => import('../pages/Pricing.jsx')],
  [/^\/estimator\/?$/, () => import('../pages/Estimator.jsx')],
  [/^\/audit\/?$/, () => import('../pages/Audit.jsx')],
  [/^\/demo\/?$/, () => import('../pages/Demo.jsx')],
  [/^\/prototypes\/?$/, () => import('../pages/Prototypes.jsx')],
  [/^\/locations\/[^/]+\/?$/, () => import('../pages/Location.jsx')],
  [/^\/(privacy|terms)\/?$/, () => import('../pages/Legal.jsx')],
  [/^\/shop(\/.*)?$/, () => import('../pages/Studio.jsx')],
]
const done = new Set()

const saver = () => {
  const c = navigator.connection
  return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))
}

export function prefetchPath(path) {
  if (!path || done.has(path)) return
  const hit = pages.find(([re]) => re.test(path))
  if (!hit) return
  done.add(path)
  hit[1]().catch(() => done.delete(path))
}

export function installPrefetch() {
  if (typeof document === 'undefined' || saver()) return () => {}
  const on = (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null
    if (!a || a.target === '_blank' || a.origin !== location.origin) return
    prefetchPath(a.pathname)
  }
  const opts = { passive: true, capture: true }
  document.addEventListener('pointerover', on, opts)
  document.addEventListener('touchstart', on, opts)
  document.addEventListener('focusin', on, opts)
  return () => {
    document.removeEventListener('pointerover', on, opts)
    document.removeEventListener('touchstart', on, opts)
    document.removeEventListener('focusin', on, opts)
  }
}

// After the first screens are up, quietly fetch the pages people open most, one at a time.
export function prefetchIdle(list = ['/services', '/portfolio', '/contact', '/journal', '/pricing', '/about', '/shop']) {
  if (typeof window === 'undefined' || saver()) return () => {}
  const ric = window.requestIdleCallback || ((f) => setTimeout(f, 1500))
  const timers = []
  const id = ric(() => list.forEach((p, i) => timers.push(setTimeout(() => prefetchPath(p), 700 * i))), { timeout: 5000 })
  return () => { (window.cancelIdleCallback || clearTimeout)(id); timers.forEach(clearTimeout) }
}
