import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

test('Pages subpath, project details and downloads', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('./')
  await expect(page.locator('#name')).toHaveText('Basavaraj Y H')
  await expect(page.locator('.brand')).toHaveAccessibleName('Basavaraj Y H')
  await expect(page.locator('.brand img')).toHaveAttribute('src', './ferrari-shield.svg')
  await expect(page.locator('.brand img')).toHaveJSProperty('complete', true)
  expect(
    await page.locator('.brand img').evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0)
  await expect(page.locator('#about p')).toHaveCount(3)
  await expect(page.locator('#about')).toContainText(
    'From writing my first lines of code in grade school',
  )
  await expect(page.locator('#about')).toContainText('orchestrating LLMs')
  await expect(page.locator('#about dt')).toHaveCount(2)
  await expect(page.locator('main')).not.toContainText('Prompt Design in Vertex AI')
  await expect(page.locator('#intro')).not.toContainText('I build Python tools')
  await expect(page.locator('#contact')).toContainText('Cloud/DevOps Engineer')
  await expect(page.locator('#projects')).not.toContainText('Tournament automation')
  {
    const label = 'MarketPulse'
    await page.getByRole('button', { name: new RegExp(label) }).click()
    const panel = page.getByRole('dialog')
    await expect(panel).toBeVisible()
    await expect(panel.getByRole('heading', { name: label })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).not.toBeVisible()
  }
  const pdf = await page.getByRole('link', { name: 'Résumé' }).first().getAttribute('href')
  expect(await (await page.request.get(new URL(pdf!, page.url()).href)).body()).toEqual(
    readFileSync('public/Basavaraj-Y-H.pdf'),
  )
  expect(errors).toEqual([])
})

test('desktop anchors, circuit, WebGL animation and bike', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./')
  for (const link of ['About', 'Projects', 'Experience', 'Skills', 'Contact']) {
    await page.getByRole('navigation').getByText(link, { exact: true }).click()
    await expect(page.getByRole('navigation').getByText(link, { exact: true })).toHaveAttribute(
      'aria-current',
      'location',
    )
    if (link !== 'Contact')
      await expect
        .poll(() =>
          page
            .locator('#' + link.toLowerCase())
            .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
        )
        .toBeLessThanOrEqual(78)
    if (link === 'Skills' || link === 'Experience') {
      const heading = await page.locator('#' + link.toLowerCase() + ' h2').boundingBox()
      const figure = await page.locator('.garage').boundingBox()
      expect(Math.abs(heading!.x + heading!.width / 2 - (figure!.x + figure!.width / 2))).toBeLessThan(2)
      await expect(page.locator('.garage canvas')).toBeVisible()
      await expect(page.locator('.garage canvas')).toHaveAttribute('width', /^[1-9][0-9]{2,}/)
    }

    if (link === 'Contact') {
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollHeight - scrollY - innerHeight))
        .toBeLessThan(2)
      await expect(page.locator('#contact .bike')).toBeInViewport()
    }
    if (!process.env.CI) await page.screenshot({ path: 'test-results/' + link + '.png' })
  }
  await expect(page.locator('.header-map .circuit path').last()).toHaveCSS('stroke-dashoffset', '0px')
  await page.getByRole('link', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
  expect(errors).toEqual([])
})

test('motion preference and no WebGL preserve the artwork', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('./')
  await page.getByRole('link', { name: 'Skills' }).click()
  await expect(page.locator('.garage canvas')).not.toBeVisible()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByRole('link', { name: 'About' }).click()
  await expect(page.locator('#about h2')).toBeInViewport()
  await expect(page.locator('.garage canvas')).not.toBeVisible()
})

for (const width of [320, 390, 680, 871, 880, 890, 912, 1024, 1440]) {
  test('responsive layout at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 880 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./')
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    // The shield itself is clipped to its outline. Check the complete header links for overflow.
    await expect(page.locator('.brand img')).toBeVisible()
    for (const link of ['.brand', 'header .resume']) {
      const bounds = await page.locator(link).boundingBox()
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
    }
    await expect
      .poll(() => page.locator('.formula').evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0)
    if (!process.env.CI) await page.screenshot({ path: 'test-results/' + width + '.png' })
    expect(await page.locator('section').evaluateAll((all) => all.map((node) => node.id))).toEqual([
      'intro',
      'about',
      'projects',
      'experience',
      'skills',
      'contact',
    ])
    await expect(page.locator('#projects button')).toHaveCount(1)
    for (const [art, title] of [
      ['.formula', '#name'],
      ['.bike', '#contact h2'],
    ]) {
      const picture = await page.locator(art).boundingBox()
      const heading = await page.locator(title).boundingBox()
      expect(picture!.x).toBeLessThan(heading!.x + heading!.width / 2)
      expect(picture!.y).toBeLessThan(heading!.y + heading!.height / 2)
      expect(picture!.y + picture!.height).toBeGreaterThan(heading!.y + heading!.height / 2)
    }
    if (width <= 880) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await page.getByRole('link', { name: 'Projects', exact: true }).click()
      await expect(page.getByRole('navigation')).toBeHidden()
      await expect(page.getByRole('heading', { name: 'Projects' })).toBeInViewport()
      await page.getByRole('button', { name: /MarketPulse/ }).click()
      await page.getByRole('button', { name: 'Close project' }).click()
      await expect(page.getByRole('dialog')).toBeHidden()
      await page.getByRole('link', { name: 'Get in touch' }).click()
      if (!process.env.CI) await page.screenshot({ path: 'test-results/contact-' + width + '.png' })
    }
  })
}

test('the rear shock changes with scroll behind Experience', async ({ page }) => {
  await page.setViewportSize({ width: 890, height: 828 })
  await page.goto('./')
  const section = page.locator('#experience')
  const frame = async (block: 'start' | 'center') => {
    await section.evaluate((node, block) => node.scrollIntoView({ behavior: 'instant', block }), block)
    await expect(page.locator('.garage canvas')).toBeVisible()
    return section.screenshot({
      path: process.env.CI ? undefined : 'test-results/shock-' + block + '.png',
    })
  }
  const compressed = await frame('center')
  const extended = await frame('start')
  expect(compressed.equals(extended)).toBe(false)
})

for (const width of [390, 871]) {
  test('centred sections with animated backgrounds at width ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 828 })
    await page.goto('./')
    const headerHeight = await page.locator('header').evaluate((el) => el.clientHeight)
    for (const id of ['experience', 'skills']) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await page.locator('nav a[href="#' + id + '"]').click()
      await expect(page.locator('.garage canvas')).toBeVisible()
      await expect
        .poll(() => page.locator('#' + id).evaluate((el) => Math.round(el.getBoundingClientRect().top)))
        .toBe(headerHeight)
      await expect(page.locator('#' + id)).toHaveCSS('text-align', 'center')
      if (!process.env.CI) await page.screenshot({ path: 'test-results/' + id + '-' + width + '.png' })
    }
  })
}

for (const success of [true, false]) {
  test(
    'EmailJS form ' + (success ? 'sends and resets' : 'preserves the draft on error'),
    async ({ page }) => {
      const requests: unknown[] = []
      // Never forward form data to a real service, including in CI.
      await page.route(/^https:/, async (route) => {
        if (route.request().url() !== 'https://api.emailjs.com/api/v1.0/email/send') return route.abort()
        requests.push(route.request().postDataJSON())
        await route.fulfill({
          status: success ? 200 : 400,
          contentType: 'text/plain',
          body: success ? 'OK' : 'error',
        })
      })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto('http://127.0.0.1:4175/')
      const form = page.locator('.message-form')
      const submit = form.getByRole('button', { name: 'Send message' })
      await submit.click()
      await expect(form.locator(':invalid').first()).toBeVisible()
      await form.getByLabel('Your name').fill('Test visitor')
      await form.getByLabel('Your email').fill('test@example.org')
      await form.getByLabel('Message').fill('   ')
      await submit.click()
      expect(requests).toHaveLength(0)
      await form.getByLabel('Message').fill('Hello & thanks!')
      await submit.click()
      await expect(form.getByRole('status')).toContainText(success ? 'was sent' : 'could not be sent')
      await expect(form.getByLabel('Message')).toHaveValue(success ? '' : 'Hello & thanks!')
      await expect(submit).toBeEnabled()
      expect(requests).toEqual([
        expect.objectContaining({
          service_id: 'service_test',
          template_id: 'template_test',
          user_id: 'public_test',
          template_params: expect.objectContaining({
            title: 'Portfolio enquiry from Test visitor',
            time: expect.stringMatching(/\d.* IST$/),
            name: 'Test visitor',
            email: 'test@example.org',
            reply_to: 'test@example.org',
            message: 'Hello & thanks!',
          }),
        }),
      ])
      if (!process.env.CI)
        await page.screenshot({ path: 'test-results/form-' + (success ? 'sent' : 'error') + '.png' })
    },
  )
}

test('static portfolio, sharing metadata and crawl files work without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  try {
    await page.goto(baseURL!)
    await expect(page.locator('h1')).toHaveText('Basavaraj Y H')
    await expect(page.locator('#projects')).toContainText('MarketPulse')
    const canonical = await page.locator('[rel=canonical]').getAttribute('href')
    expect(canonical).toBe('https://basavarajyhofficial.github.io/')
    const preview = new URL('portfolio.jpg', canonical!).href
    await expect(page.locator('[property="og:image"]')).toHaveAttribute('content', preview)
    await expect(page.locator('[name="twitter:image"]')).toHaveAttribute('content', preview)
    const profile = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(profile.mainEntity.name).toBe('Basavaraj Y H')
    const get = async (path: string) => page.request.get(new URL(path, baseURL).href)
    expect(await (await get('robots.txt')).text()).toContain('Sitemap: ' + canonical + 'sitemap.xml')
    expect(await (await get('sitemap.xml')).text()).toContain('<loc>' + canonical + '</loc>')
    await page.goto(new URL('portfolio.jpg', baseURL).href)
    expect(
      await page
        .locator('img')
        .evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight]),
    ).toEqual([1200, 630])
  } finally {
    await page.close()
  }
})
