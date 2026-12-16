// ─────────────────────────────────────────────────────────────
//  NOX content engine.
//  Every editable piece of the site lives in the data files
//  (data.js, posts.js, story.js, merch.js, cases.js). This engine
//  snapshots those defaults, then applies "overrides" (made in the
//  admin panel) IN PLACE onto the same arrays/objects, so every
//  component keeps working with zero changes and edits show up
//  instantly. Overrides are loaded from, in order of preference:
//    1. the live API (/api/content, shared by all visitors)
//    2. a static /content.json published with the site
//    3. this browser's localStorage (the admin's own draft)
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react'
import * as dataMod from '../data.js'
import * as postsMod from '../posts.js'
import * as storyMod from '../story.js'
import * as merchMod from '../merch.js'
import * as casesMod from '../cases.js'
import { setTextMap, setImageMap } from './textpatch.js'

const LS_KEY = 'nox-content'

// ── registry of everything editable (live objects) ──
export const registry = {}
for (const mod of [dataMod, postsMod, storyMod, merchMod, casesMod]) {
  for (const [k, v] of Object.entries(mod)) {
    if (v && typeof v === 'object') registry[k] = v
  }
}
const clone = (v) => JSON.parse(JSON.stringify(v))
export const defaults = {}
for (const [k, v] of Object.entries(registry)) defaults[k] = clone(v)

// Friendly names + grouping for the admin panel.
export const SECTIONS = [
  { key: 'products', label: 'Merch products', group: 'Shop', icon: 'bag' },
  { key: 'shop', label: 'Shop page text', group: 'Shop' },
  { key: 'studio', label: 'Studio text', group: 'Shop' },
  { key: 'looks', label: 'Studio outfits (looks)', group: 'Shop' },
  { key: 'services', label: 'Services', group: 'Website', icon: 'code' },
  { key: 'doors', label: 'Home doors', group: 'Website' },
  { key: 'projects', label: 'Projects & portfolio', group: 'Website' },
  { key: 'caseExtras', label: 'Case study details', group: 'Website' },
  { key: 'posts', label: 'Journal posts', group: 'Website' },
  { key: 'story', label: 'Our story timeline', group: 'Website' },
  { key: 'stats', label: 'Home stats', group: 'Website' },
  { key: 'marquee', label: 'Scrolling words', group: 'Website' },
  { key: 'values', label: 'About: values', group: 'Website' },
  { key: 'about', label: 'About: text', group: 'Website' },
  { key: 'tech', label: 'Tools & tech', group: 'Website' },
  { key: 'areas', label: 'Areas we serve', group: 'Website' },
  { key: 'why', label: 'Why NOX strip', group: 'Website' },
  { key: 'process', label: 'How we work', group: 'Website' },
  { key: 'kenyaFeatures', label: 'Built for Kenya', group: 'Website' },
  { key: 'testimonials', label: 'Testimonials', group: 'Website' },
  { key: 'faqs', label: 'FAQs', group: 'Website' },
  { key: 'pricingGroups', label: 'Pricing packages', group: 'Pricing' },
  { key: 'bundles', label: 'Bundles', group: 'Pricing' },
  { key: 'addons', label: 'Add-ons', group: 'Pricing' },
  { key: 'payTerms', label: 'Payment steps', group: 'Pricing' },
  { key: 'included', label: 'Included in every project', group: 'Pricing' },
  { key: 'pricingFaqs', label: 'Pricing FAQs', group: 'Pricing' },
  { key: 'estimator', label: 'Cost estimator', group: 'Pricing' },
  { key: 'auditQuestions', label: 'Website audit questions', group: 'Pricing' },
  { key: 'brand', label: 'Brand & contact', group: 'Settings', icon: 'pin' },
  { key: 'nav', label: 'Menu links', group: 'Settings' },
  { key: 'site', label: 'Top bar, banner & SEO', group: 'Settings' },
]

// ── state ──
const emptyOv = () => ({ v: 1, collections: {}, text: {}, img: {}, style: { day: {}, night: {} }, updatedAt: 0 })
export const state = { ov: emptyOv(), version: 0, mode: 'local', ready: false, lastError: '' }
const subs = new Set()
const emit = () => {
  state.version++
  subs.forEach((f) => f())
}
export const subscribe = (f) => (subs.add(f), () => subs.delete(f))
export const useContentVersion = () => useSyncExternalStore(subscribe, () => state.version)

function replaceInPlace(target, src) {
  if (Array.isArray(target)) target.splice(0, target.length, ...clone(src))
  else {
    Object.keys(target).forEach((k) => delete target[k])
    Object.assign(target, clone(src))
  }
}

let styleEl
function applyStyle(style = {}) {
  if (typeof document === 'undefined') return
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = 'nox-custom-style'
    document.head.appendChild(styleEl)
  }
  const rule = (mode) => {
    const e = Object.entries(style[mode] || {}).filter(([, v]) => v)
    return e.length ? `html[data-mode='${mode}']{${e.map(([k, v]) => `${k}:${v}`).join(';')}}` : ''
  }
  styleEl.textContent = rule('day') + rule('night') + (state.ov.css || '')
}

export function applyOverrides(ov) {
  state.ov = { ...emptyOv(), ...ov, style: { day: {}, night: {}, ...(ov?.style || {}) } }
  for (const [k, live] of Object.entries(registry)) {
    const next = state.ov.collections[k] !== undefined ? state.ov.collections[k] : defaults[k]
    if (JSON.stringify(live) !== JSON.stringify(next)) replaceInPlace(live, next)
  }
  setTextMap(state.ov.text || {})
  setImageMap(state.ov.img || {})
  applyStyle(state.ov.style)
}

// ── local cache ──
function readLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
function writeLocal() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state.ov))
    state.lastError = ''
  } catch {
    state.lastError = 'This browser is out of storage space for local drafts. Remove some images or connect live storage.'
  }
}

// ── remote ──
const token = () => {
  try {
    return sessionStorage.getItem('nox-admin-token') || ''
  } catch {
    return ''
  }
}
export async function remoteStatus() {
  try {
    const r = await fetch('/api/content', { cache: 'no-store' })
    if (!r.ok) return { available: false }
    const j = await r.json()
    return { available: true, configured: !!j.configured, content: j.content || null }
  } catch {
    return { available: false }
  }
}
async function staticContent() {
  try {
    const r = await fetch('/content.json', { cache: 'no-cache' })
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return null
    return await r.json()
  } catch {
    return null
  }
}

export function boot() {
  const local = readLocal()
  if (local) applyOverrides(local) // instant: no flash of old content on the admin's own browser
  state.ready = true
  return (async () => {
    const rs = await remoteStatus()
    if (rs.available && rs.configured) {
      state.mode = 'remote'
      if (rs.content) {
        applyOverrides(rs.content)
        writeLocal()
      }
      emit()
      return
    }
    const st = await staticContent()
    if (st && (!local || (st.updatedAt || 0) >= (local.updatedAt || 0))) {
      state.mode = 'static'
      applyOverrides(st)
      emit()
    } else if (st) {
      state.mode = 'static'
    }
  })()
}

// ── admin mutations ──
let saveTimer
function touch() {
  state.ov.updatedAt = Date.now()
  writeLocal()
  emit()
}
export function setCollection(key, value) {
  state.ov.collections[key] = clone(value)
  replaceInPlace(registry[key], value)
  touch()
}
export function resetCollection(key) {
  delete state.ov.collections[key]
  replaceInPlace(registry[key], defaults[key])
  touch()
}
export function setText(orig, val) {
  if (!val || val === orig) delete state.ov.text[orig]
  else state.ov.text[orig] = val
  setTextMap(state.ov.text)
  touch()
}
export function setStyle(mode, k, v) {
  state.ov.style[mode] = { ...(state.ov.style[mode] || {}) }
  if (v) state.ov.style[mode][k] = v
  else delete state.ov.style[mode][k]
  applyStyle(state.ov.style)
  touch()
}
// The visual editor (parent window) pushes its full state into the preview iframe.
export function syncFromParent(ov) {
  applyOverrides(ov)
  emit()
}
export function setImage(orig, val) {
  state.ov.img = { ...(state.ov.img || {}) }
  if (!val || val === orig) delete state.ov.img[orig]
  else state.ov.img[orig] = val
  setImageMap(state.ov.img)
  touch()
}
export function setCss(v) {
  state.ov.css = v
  applyStyle(state.ov.style)
  touch()
}
export function importAll(ov) {
  applyOverrides(ov)
  touch()
}
export function resetAll() {
  applyOverrides(emptyOv())
  touch()
}
export const isModified = (k) => state.ov.collections[k] !== undefined

// Push the current overrides live (needs the API + admin token).
export async function publish() {
  const r = await fetch('/api/content', {
    method: 'PUT',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token() },
    body: JSON.stringify(state.ov),
  })
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Could not publish (' + r.status + ')')
  return true
}
export function schedulePublish(onDone) {
  if (state.mode !== 'remote') return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    try {
      await publish()
      onDone?.(null)
    } catch (e) {
      onDone?.(e.message)
    }
  }, 700)
}

export const exportJSON = () => JSON.stringify(state.ov, null, 2)

// Page-view beacon (only when live storage is connected).
export function track(path) {
  if (state.mode !== 'remote' || path.startsWith('/admin')) return
  try {
    navigator.sendBeacon('/api/track', JSON.stringify({ p: path }))
  } catch {
    /* ignore */
  }
}
