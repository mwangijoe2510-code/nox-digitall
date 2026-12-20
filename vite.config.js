import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Preload the two fonts the first screen needs, so text never waits on a second round trip.
const preloadFonts = () => ({
  name: 'nox-preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle) return html
      const want = [/bricolage-grotesque-latin-wght-normal/, /instrument-sans-latin-400-normal/]
      const tags = Object.keys(ctx.bundle)
        .filter((f) => f.endsWith('.woff2') && want.some((r) => r.test(f)))
        .map((f) => `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/${f}" />`)
      return tags.length ? html.replace('</head>', tags.join('\n') + '\n  </head>') : html
    },
  },
})

export default defineConfig({ plugins: [react(), preloadFonts()] })
