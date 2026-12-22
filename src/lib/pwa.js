// NOX Studio as an installable app of its own (separate from the NOX Digital site).
// - the Studio has its own manifest + icons, chosen in index.html before the page loads and kept in step here
// - the browser's install prompt is captured once and handed to the Studio's Install button
// - iPhone/iPad Safari has no install prompt, so it gets a short "Add to Home Screen" guide instead
import { useEffect, useState } from 'react'
import { ls } from './store.js'

const isStudioPath = (p = location.pathname) => p === '/shop' || p.indexOf('/shop/') === 0 || p === '/shop/'
let deferred = null
let promptFor = null // 'studio' | 'site': which manifest was active when the browser offered the prompt
let installed = false
const subs = new Set()
const emit = () => subs.forEach((f) => f())

export const isStandalone = () => {
  try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true } catch { return false }
}
export const isIOS = () => {
  try { const ua = navigator.userAgent; return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) } catch { return false }
}
const isSafariLike = () => { try { return /^((?!chrome|android|crios|fxios|edgios).)*safari/i.test(navigator.userAgent) || isIOS() } catch { return false } }

export function syncManifest(path = location.pathname) {
  try {
    const studio = isStudioPath(path)
    const set = (id, attr, v) => { const e = document.getElementById(id); if (e && e.getAttribute(attr) !== v) e.setAttribute(attr, v) }
    set('app-manifest', 'href', studio ? '/studio.webmanifest' : '/site.webmanifest')
    set('app-touch', 'href', studio ? '/studio/apple-touch-icon.png' : '/apple-touch-icon.png')
    set('app-title', 'content', studio ? 'NOX Studio' : 'NOX Digital')
  } catch { /* ignore */ }
}

export function initPwa() {
  if (typeof window === 'undefined' || initPwa.done) return
  initPwa.done = true
  installed = isStandalone()
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; promptFor = isStudioPath() ? 'studio' : 'site'; emit() })
  window.addEventListener('appinstalled', () => { installed = true; deferred = null; ls.setItem('nox-studio-installed', '1'); emit() })
  try { matchMedia('(display-mode: standalone)').addEventListener('change', () => { installed = isStandalone(); emit() }) } catch { /* ignore */ }
}

export const DISMISS_KEY = 'nox-studio-install-no'
export const dismissedRecently = (days = 14) => { const t = Number(ls.getItem(DISMISS_KEY) || 0); return !!t && Date.now() - t < days * 864e5 }
export const dismissInstall = () => { ls.setItem(DISMISS_KEY, String(Date.now())); emit() }

export async function promptInstall() {
  if (!deferred || promptFor !== 'studio') return 'unavailable'
  try {
    deferred.prompt()
    const r = await deferred.userChoice
    deferred = null; emit()
    return r && r.outcome === 'accepted' ? 'accepted' : 'dismissed'
  } catch { return 'unavailable' }
}

// what the Studio's install UI should show right now
export function useInstall() {
  const [, tick] = useState(0)
  useEffect(() => { initPwa(); const f = () => tick((n) => n + 1); subs.add(f); return () => { subs.delete(f) } }, [])
  const standalone = installed || isStandalone()
  const ios = !standalone && isIOS() && isSafariLike()
  const canPrompt = !standalone && !!deferred && promptFor === 'studio'
  // a prompt that was offered for the main site cannot install the Studio: a quick reload hands the browser the Studio manifest
  const staleOffer = !standalone && !!deferred && promptFor !== 'studio'
  return { standalone, ios, canPrompt, staleOffer, available: canPrompt || ios || staleOffer, prompt: promptInstall }
}
