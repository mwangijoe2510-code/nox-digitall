// Replaces visible text on the page using a { "original text": "new text" } map,
// so the admin can edit any wording anywhere. Mutates text-node values in place
// (React keeps its node references) and re-applies when the page changes.
let map = {}
let imgMap = {}
let obs
let queued = false
const skip = (el) => !el || /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT)$/.test(el.tagName) || el.closest?.('[data-no-patch]')
function run() {
  queued = false
  const root = document.getElementById('root')
  if (!root) return
  if (Object.keys(imgMap).length) {
    root.querySelectorAll('img').forEach((im) => {
      const o = im.getAttribute('data-orig') || im.getAttribute('src')
      if (o && o in imgMap) {
        if (!im.getAttribute('data-orig')) im.setAttribute('data-orig', o)
        if (im.getAttribute('src') !== imgMap[o]) im.setAttribute('src', imgMap[o])
      } else if (im.getAttribute('data-orig') && im.getAttribute('src') !== im.getAttribute('data-orig')) {
        im.setAttribute('src', im.getAttribute('data-orig'))
      }
    })
  }
  if (!Object.keys(map).length) return
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  let n
  while ((n = w.nextNode())) {
    const raw = n.nodeValue
    const key = raw.trim()
    if (!key || !(key in map)) continue
    if (skip(n.parentElement)) continue
    const next = raw.replace(key, map[key])
    if (next !== raw) n.nodeValue = next
  }
}
const queue = () => {
  if (queued) return
  queued = true
  requestAnimationFrame(run)
}
export function setTextMap(m) {
  map = m || {}
  if (typeof document === 'undefined') return
  if (!obs) {
    obs = new MutationObserver(queue)
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true })
  }
  queue()
}
export function setImageMap(m) {
  imgMap = m || {}
  if (typeof document !== 'undefined') queue()
}
export const getTextMap = () => map
