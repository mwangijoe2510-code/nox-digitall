import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync } from 'node:fs'

// Optional project screenshots live in /public/work. Only the files that really exist are listed, so the site never wastes a request on one that does not.
const workFiles = () => (existsSync('public/work') ? readdirSync('public/work').filter((f) => /\.(jpe?g|png|webp)$/i.test(f)) : [])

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

// `inset: 0` is not understood by iOS 14.0 and old Android browsers, and it is what pins most photos in place. Write it out as top/right/bottom/left.
const expandInset = () => ({
  postcssPlugin: 'nox-expand-inset',
  Declaration: {
    inset(decl, { list }) {
      const v = list.space(decl.value)
      if (!v.length || v.length > 4) return
      const [t, r = t, b = t, l = r] = v
      const out = { top: t, right: r, bottom: b, left: l }
      for (const [prop, value] of Object.entries(out)) decl.cloneBefore({ prop, value })
      decl.remove()
    },
  },
})
expandInset.postcss = true

// Container-query units (cqw) need iOS 16 / Chrome 105. Every "Ncqw" is written as calc(var(--cqw) * N): identical result in new browsers
// (--cqw is 1cqw), and older browsers get --cqw as pixels from src/lib/cqPolyfill.js. Containers are tagged with --cq-box so the polyfill can find them.
const cqUnits = () => ({
  postcssPlugin: 'nox-cq-units',
  Declaration(decl) {
    if (decl.prop === '--cqw' || decl.prop === '--cq-box') return
    if (decl.prop === 'container-type' && decl.parent && !decl.parent.some((n) => n.prop === '--cq-box')) decl.cloneBefore({ prop: '--cq-box', value: '1' })
    if (decl.value.includes('cqw')) decl.value = decl.value.replace(/(-?\d*\.?\d+)cqw\b/g, (_, n) => `calc(var(--cqw) * ${n})`)
  },
  Once(root) { let has = false; root.walkDecls((d) => { if (d.value.includes('cqw')) has = true }); if (has) root.prepend({ selector: ':root', nodes: [{ prop: '--cqw', value: '1cqw' }] }) },
})
cqUnits.postcss = true

// Build for older phones as well (iOS 13+, Chrome/Android 79+): modern syntax is rewritten and newer CSS shorthands are expanded.
export default defineConfig({
  plugins: [react(), preloadFonts()],
  define: { __WORK_FILES__: JSON.stringify(workFiles()) },
  css: { postcss: { plugins: [expandInset(), cqUnits()] } },
  build: { target: ['es2019', 'chrome79', 'safari13', 'firefox72', 'edge79'], cssTarget: ['chrome79', 'safari13', 'firefox72'] },
})
