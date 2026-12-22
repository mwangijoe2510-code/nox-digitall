import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/space-mono/400.css'
import './styles.css'
import './signature.css'
import { cqPolyfill } from './lib/cqPolyfill.js'
import './shop.css'
import './kenya.css'
import './forms.css'
import './perf.css'
import App from './App.jsx'
import { LangProvider } from './lib/i18n.jsx'
import { boot } from './lib/content.js'
import { installEditMode } from './lib/editmode.js'
import { initPwa } from './lib/pwa.js'

// handwriting + bold mono are decoration: load them once the page is up so they never compete with the first paint
const lateFonts = () => { import('@fontsource/caveat/500.css'); import('@fontsource/caveat/700.css'); import('@fontsource/space-mono/700.css') }
window.addEventListener('load', () => ((window.requestIdleCallback || ((f) => setTimeout(f, 800)))(lateFonts, { timeout: 2500 })), { once: true })

cqPolyfill()
const start = () =>
  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter>
        <LangProvider>
          <App />
        </LangProvider>
      </BrowserRouter>
    </React.StrictMode>
  )

initPwa() // catch the browser's install offer as early as possible

// Load admin-made content first (max 600 ms) so visitors never see old text flash.
installEditMode()
const booted = boot()
// Returning visitors already have the latest content cached, so they never wait. First-time visitors wait a quarter second at most.
Promise.race([booted, new Promise((r) => setTimeout(r, booted.cached ? 0 : 250))]).then(start, start)
if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
