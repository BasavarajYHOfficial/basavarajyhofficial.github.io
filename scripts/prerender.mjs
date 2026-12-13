import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'

// Render the same App once at build time so crawlers can read the portfolio without JavaScript.
await build({
  publicDir: false,
  logLevel: 'warn',
  build: {
    ssr: 'src/prerender.tsx',
    outDir: 'node_modules/.portfolio-render',
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { markup } = await import('../node_modules/.portfolio-render/render.mjs')
const index = 'dist/index.html'
const html = await readFile(index, 'utf8')
const placeholder = '<div id="root"></div>'
if (!html.includes(placeholder) || !markup.includes('<h1')) throw new Error('Portfolio prerender failed')
await writeFile(
  index,
  html.replace(placeholder, () => '<div id="root">' + markup + '</div>'),
)
