// Runs inside the admin's preview iframe (?nox-edit=1): clicks report text/images to the admin instead of navigating.
import { getTextMap } from './textpatch.js'
import { syncFromParent } from './content.js'

export function installEditMode() {
  if (typeof window === 'undefined' || window.parent === window || !/[?&]nox-edit=1/.test(location.search)) return
  const st = document.createElement('style')
  st.textContent = `html{cursor:crosshair}*{cursor:crosshair!important}*:hover{outline:1.5px dashed #ff7a1a!important;outline-offset:2px}
  .nox-edit-badge{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99999;background:#ff7a1a;color:#111;font:600 12px system-ui;padding:8px 14px;border-radius:99px;box-shadow:0 6px 24px #0006;pointer-events:none}
  .wa-fab,.top-clock{pointer-events:none}`
  document.head.appendChild(st)
  const b = document.createElement('div')
  b.className = 'nox-edit-badge'
  b.setAttribute('data-no-patch', '')
  b.textContent = 'Edit mode: click any text or picture'
  document.body.appendChild(b)

  const reverse = (shown) => {
    const m = getTextMap()
    for (const k in m) if (m[k] === shown) return k
    return shown
  }
  const textAt = (x, y) => {
    let n, off = 0
    if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); n = r?.startContainer; off = r?.startOffset }
    else if (document.caretPositionFromPoint) { const r = document.caretPositionFromPoint(x, y); n = r?.offsetNode; off = r?.offset }
    return n && n.nodeType === 3 && n.nodeValue.trim() ? { n, off } : null
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest?.('.nox-edit-badge')) return
    e.preventDefault(); e.stopPropagation()
    const img = e.target.closest?.('img')
    const t = textAt(e.clientX, e.clientY)
    if (t) {
      const shown = t.n.nodeValue.trim()
      window.parent.postMessage({ type: 'nox-text', orig: reverse(shown), cur: shown }, location.origin)
    } else if (img) {
      window.parent.postMessage({ type: 'nox-img', orig: img.getAttribute('data-orig') || img.getAttribute('src'), cur: img.getAttribute('src') }, location.origin)
    }
  }, true)
  document.addEventListener('submit', (e) => e.preventDefault(), true)
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'nox-apply') return
    syncFromParent(e.data.ov)
  })
  window.parent.postMessage({ type: 'nox-ready' }, location.origin)
}
