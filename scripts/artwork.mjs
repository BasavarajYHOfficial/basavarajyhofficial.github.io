// Run with npm run artwork after changing the racing artwork, name, or role.
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import { track, bounds } from '../src/track.ts'

const url = (path, type) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
const car = url('public/formula.webp', 'image/webp')
const font = url(
  'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  'font/woff2',
)
const browser = await chromium.launch({ channel: process.platform === 'darwin' ? 'chrome' : undefined })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await page.setContent(`<!doctype html><html lang="en"><style>
@font-face{font-family:Inter;src:url(${font});font-weight:100 900}
body{margin:0;background:radial-gradient(ellipse at 82% 44%,#481115,transparent 47%),#100f0f;overflow:hidden;color:#faf9f8;font-family:Inter}
main{position:absolute;left:78px;top:183px}
p{display:flex;align-items:center;gap:12px;margin:0;color:#d3cccb;font-size:23px;letter-spacing:-.02em}
h1{font-size:81px;line-height:1.1;letter-spacing:-.06em;font-weight:810;margin:24px 0 21px -3px}
h2{font-size:36px;font-weight:550;letter-spacing:-.037em;line-height:1.35;margin:0}
img{position:absolute;top:74px;right:-83px;width:784px;filter:drop-shadow(0 35px 22px #000b)}
.floor{position:absolute;inset:-120px -300px -110px 245px;background:linear-gradient(#ff444440 1px,transparent 1px),linear-gradient(90deg,#ff444440 1px,transparent 1px);background-size:54px 54px;mask-image:radial-gradient(ellipse closest-side,black,transparent);transform:perspective(750px) rotateX(50deg) rotateZ(-22deg)}
.track{position:absolute;bottom:46px;left:80px;width:92px;transform:rotate(12deg)}
</style><div class="floor"></div><img src="${car}" alt="">
<main><p><svg width="22" height="26" viewBox="0 0 24 24"><path fill="#ff343a" fill-rule="evenodd" d="M12 24S3 14 3 10a9 9 0 1 1 18 0c0 4-9 14-9 14M12 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8"/></svg>Bengaluru, India</p>
<h1>Basavaraj Y H</h1><h2>Cloud &amp; DevOps<br>Software Development</h2></main>
<svg class="track" viewBox="${bounds}"><path d="${track}" fill="none" stroke="#cec5c4" stroke-width="3.5" stroke-linejoin="round"/><circle cx="24" cy="119" r="10" fill="#ff343a"/></svg></html>`)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'public/portfolio.jpg', quality: 92 })
  // Generate smaller delivery variants locally. No runtime image processing or remote service.
  for (const [source, type, width, target] of [
    [car, 'image/webp', 900, 'formula-900.webp'],
    [url('public/bike.webp', 'image/webp'), 'image/webp', 960, 'bike-960.webp'],
    [url('public/mark.svg', 'image/svg+xml'), 'image/png', 180, 'apple-touch-icon.png'],
    [url('public/mark.svg', 'image/svg+xml'), 'image/png', 48, 'favicon.png'],
  ]) {
    const data = await page.evaluate(
      async ({ source, type, width }) => {
        const img = new Image()
        img.src = source
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = Math.round((width * img.naturalHeight) / img.naturalWidth)
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL(type, 0.85).split(',')[1]
      },
      { source, type, width },
    )
    writeFileSync('public/' + target, Buffer.from(data, 'base64'))
  }
} finally {
  await browser.close()
}
