// "Get NOX Studio as an app": install button for the Studio bar, a small first-visit card, and the Add-to-Home-Screen guide for iPhone / iPad.
import { useEffect, useState } from 'react'
import { Icon } from './ui.jsx'
import { dismissInstall, dismissedRecently, useInstall } from '../lib/pwa.js'

async function runInstall(i, openGuide) {
  if (i.canPrompt) return i.prompt()
  if (i.staleOffer) { location.reload(); return 'reload' }
  openGuide()
  return 'guide'
}

export function InstallButton({ onGuide }) {
  const i = useInstall()
  if (!i.available) return null
  return (
    <button type="button" className="st-install" onClick={() => runInstall(i, onGuide)} aria-label="Install the NOX Studio app">
      <Icon name="download" size={16} stroke={1.9} />
      <span>Install app</span>
    </button>
  )
}

export function InstallCard({ onGuide, intro, force }) {
  const i = useInstall()
  const [ready, setReady] = useState(false)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (intro) return
    const t = setTimeout(() => setReady(true), force ? 600 : 5200)
    return () => clearTimeout(t)
  }, [intro, force])
  if (!i.available || gone || !ready || (!force && dismissedRecently())) return null
  const close = () => { dismissInstall(); setGone(true) }
  return (
    <aside className="st-icard" role="dialog" aria-label="Install NOX Studio">
      <img src="/studio/icon-192.png" alt="" width="56" height="56" decoding="async" />
      <div>
        <b>Get NOX Studio as an app</b>
        <p>Opens straight to the merch, full screen, one tap from your home screen.</p>
        <div className="st-icard-go">
          <button type="button" className="st-ibtn" onClick={async () => { const r = await runInstall(i, onGuide); if (r === 'accepted') setGone(true) }}>Install</button>
          <button type="button" className="st-igho" onClick={close}>Not now</button>
        </div>
      </div>
      <button type="button" className="st-iclose" onClick={close} aria-label="Close"><Icon name="close" size={16} /></button>
    </aside>
  )
}

const ShareGlyph = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 00-1 1v8a1 1 0 001 1h14a1 1 0 001-1v-8a1 1 0 00-1-1h-1" /></svg>
)

export function InstallSheet({ open, onClose }) {
  useEffect(() => {
    if (!open) return
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="st-isheet" role="dialog" aria-modal="true" aria-label="Add NOX Studio to your home screen" onClick={onClose}>
      <div className="st-isheet-box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="st-iclose" onClick={onClose} aria-label="Close"><Icon name="close" size={16} /></button>
        <img src="/studio/icon-192.png" alt="" width="72" height="72" decoding="async" />
        <h3>Add NOX Studio to your home screen</h3>
        <p>It takes about ten seconds and works like any other app on your phone.</p>
        <ol>
          <li><span className="n">1</span><span>Tap the <b>Share</b> button <span className="gl"><ShareGlyph /></span> in Safari's toolbar.</span></li>
          <li><span className="n">2</span><span>Scroll down and choose <b>Add to Home Screen</b>.</span></li>
          <li><span className="n">3</span><span>Tap <b>Add</b>. NOX Studio appears with its own icon.</span></li>
        </ol>
        <button type="button" className="st-ibtn wide" onClick={onClose}>Got it</button>
      </div>
    </div>
  )
}
