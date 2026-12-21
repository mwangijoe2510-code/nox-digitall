// Container-query units for older browsers (iOS 15 and below, Chrome before 105).
// The stylesheet writes every "Ncqw" as calc(var(--cqw) * N). Browsers that understand cqw get --cqw: 1cqw from the stylesheet and this file does nothing.
// Older ones get --cqw set here, in pixels, on each container (the CSS tags them with --cq-box), so phone mock-ups, cards and shelves keep their proportions.
export function cqPolyfill() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const native = window.CSS && CSS.supports && CSS.supports('width', '1cqw')
  if (native && !window.__noCQ) return
  const seen = new WeakSet()
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((list) => list.forEach((e) => set(e.target))) : null
  const set = (el) => {
    const cs = getComputedStyle(el)
    const w = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)
    if (w > 0) el.style.setProperty('--cqw', w / 100 + 'px')
  }
  const selectors = new Set()
  const scanned = new WeakSet()
  const collect = (rules) => {
    for (const r of rules || []) {
      if (r.cssRules && !r.selectorText) { collect(r.cssRules); continue }
      if (r.style && r.selectorText && r.style.getPropertyValue('--cq-box')) selectors.add(r.selectorText)
    }
  }
  const scan = () => {
    for (const sh of document.styleSheets) { if (scanned.has(sh)) continue; scanned.add(sh); try { collect(sh.cssRules) } catch { /* cross-origin sheet */ } }
    if (!selectors.size) return
    let nodes = []
    try { nodes = document.querySelectorAll([...selectors].join(',')) } catch { return }
    nodes.forEach((el) => { if (seen.has(el)) return; seen.add(el); set(el); if (ro) ro.observe(el) })
  }
  let t
  const later = () => { clearTimeout(t); t = setTimeout(scan, 80) }
  scan()
  addEventListener('load', scan)
  addEventListener('resize', later)
  if (typeof MutationObserver !== 'undefined') new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true })
}
