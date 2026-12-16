import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/instrument-sans/400.css'
import '@fontsource/instrument-sans/500.css'
import '@fontsource/instrument-sans/600.css'
import '@fontsource/caveat/500.css'
import '@fontsource/caveat/700.css'
import '@fontsource/space-mono/400.css'
import '@fontsource/space-mono/700.css'
import './styles.css'
import './signature.css'
import './day.css'
import './shop.css'
import './kenya.css'
import App from './App.jsx'
import { LangProvider } from './lib/i18n.jsx'
import { boot } from './lib/content.js'
import { installEditMode } from './lib/editmode.js'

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

// Load admin-made content first (max 600 ms) so visitors never see old text flash.
installEditMode()
Promise.race([boot(), new Promise((r) => setTimeout(r, 600))]).then(start, start)
