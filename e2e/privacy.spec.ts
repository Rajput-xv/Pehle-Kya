import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import type { Rule } from '../src/planner/rules'

const correctName = 'Zevon Testlayne'
const aadhaarName = 'Zevon Testlane'
const dob = '1988-07-26'
const updateCount = '0000000000000001'
const enteredValues = [correctName, aadhaarName, dob, updateCount]
const aadhaarRule = JSON.parse(readFileSync('rules/aadhaar-name.json', 'utf8')) as Extract<Rule, { status: 'VERIFIED' }>
const sourceUrls = [aadhaarRule, ...aadhaarRule.prerequisites].map(source => source.source_url)
const requestUrls = sourceUrls.map(url => url.split('#')[0])

function containsInput(value: string): boolean {
  const decoded = value.replace(/\+/g, ' ').replace(/%([0-9a-f]{2})/gi, (_, hex: string) =>
    String.fromCharCode(Number.parseInt(hex, 16)),
  )
  return enteredValues.some(input => decoded.toLowerCase().includes(input.toLowerCase()))
}

test('keeps entries local while solving, previewing, printing and opening citations', async ({
  baseURL, context, page,
}, testInfo) => {
  if (!baseURL) throw new Error('The test requires the production preview URL')
  expect(new URL(baseURL).pathname).toBe('/Pehle-Kya/')
  const staticUrls = new Set([
    baseURL,
    new URL('pehle-kya.svg', baseURL).href,
    ...readdirSync('dist/assets')
      .filter(file => /\.(css|js|woff2?)$/.test(file))
      .map(file => new URL(`assets/${file}`, baseURL).href),
  ])
  const violations: string[] = []
  const officialRequests: string[] = []
  let clickedSource: string | undefined

  await context.routeWebSocket('**/*', socket => {
    violations.push(`Unexpected WebSocket: ${socket.url()}`)
    return socket.close()
  })
  await context.route('**/*', async route => {
    const request = route.request()
    const url = request.url().split('#')[0]
    const headers = Object.entries(await request.allHeaders())
    const body = request.postData()
    if ([request.url(), body ?? '', ...headers.flat()].some(containsInput)) {
      violations.push('Found a synthetic input value in a request URL, header or body')
      return route.abort()
    }
    if (request.method() === 'GET' && body === null && staticUrls.has(request.url())) {
      return route.continue()
    }
    if (request.method() === 'GET' && body === null && url === clickedSource &&
      request.isNavigationRequest() && !headers.some(([name]) => name === 'referer')) {
      officialRequests.push(url)
      // Observe the popup request without making a live call to the issuer.
      return route.fulfill({ contentType: 'text/plain', body: 'Intercepted official citation' })
    }
    violations.push(`Unexpected ${request.method()} ${request.url()}`)
    return route.abort()
  })

  try {
    await page.addInitScript(() => {
      window.print = () => document.documentElement.setAttribute('data-print-requested', '')
    })
    await page.goto('./')
    await page.getByRole('heading', { name: 'Which record comes first?' }).waitFor()
    for (const [record, name] of [['intended', correctName], ['aadhaar', aadhaarName], ['passport', correctName]]) {
      await page.locator(`input[name="${record}-name"]`).fill(name)
      await page.locator(`input[name="${record}-dob"]`).fill(dob)
    }
    await page.getByRole('textbox', { name: 'Counted Aadhaar name updates already used' }).fill(updateCount)
    for (const condition of aadhaarRule.conditions) {
      await page.locator(`input[name="${condition}"]`).check()
    }
    await page.getByRole('button', { name: 'Check my records' }).click()
    await expect(page.getByText('One visit is enough under the checked rules.')).toBeVisible()
    await expect(page.getByText('You have one name update left.', { exact: false })).toBeVisible()
    await page.getByRole('button', { name: 'Preview Counter Slip' }).click()
    const slip = page.getByRole('article', { name: /Counter Slip/ })
    await expect(slip.getByText(correctName, { exact: true })).toBeVisible()
    await expect(slip.getByText(aadhaarName, { exact: true })).toBeVisible()
    await expect(slip.getByRole('heading', { name: 'Aadhaar surname spelling correction' })).toBeVisible()
    await expect(slip.getByRole('heading', { name: 'आधार में उपनाम की वर्तनी में सुधार' })).toBeVisible()

    await page.getByRole('button', { name: 'हिन्दी' }).press('Enter')
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi-IN')
    await expect(page.getByText('नाम बदलने का एक ही मौका बचा है।', { exact: false })).toBeVisible()
    await expect(page.locator('[name=intended-name]')).toHaveValue(correctName)
    await expect(slip).toBeVisible()
    await expect(page.getByRole('button', { name: 'पर्ची प्रिंट करें' })).toBeVisible()
    await page.getByRole('button', { name: 'English' }).press('Space')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN')

    const officialLinks = page.getByRole('link')
    await expect(officialLinks).toHaveCount(sourceUrls.length * 2)
    for (let index = 0; index < sourceUrls.length * 2; index++) {
      const href = sourceUrls[index % sourceUrls.length]
      const link = officialLinks.nth(index)
      await expect(link).toHaveAttribute('href', href)
      await expect(link).toHaveAttribute('rel', /\bnoreferrer\b/)
      expect(containsInput(href)).toBe(false)
    }
    await page.getByRole('button', { name: 'Print slip' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-print-requested', '')
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('form')).toBeHidden()
    await expect(slip).toBeVisible()
    const pdfPath = testInfo.outputPath('counter-slip.pdf')
    const pdf = await page.pdf({ path: pdfPath, preferCSSPageSize: true })
    await testInfo.attach('counter-slip', { path: pdfPath, contentType: 'application/pdf' })
    const pdfData = pdf.toString('latin1')
    expect(pdfData.match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
    for (const href of sourceUrls) expect(pdfData).toContain(href)
    await page.emulateMedia({ media: 'screen' })

    for (const [index, requestUrl] of requestUrls.entries()) {
      clickedSource = requestUrl
      const popupPromise = page.waitForEvent('popup')
      await officialLinks.nth(index).click()
      const popup = await popupPromise
      await expect(popup.getByText('Intercepted official citation')).toBeVisible()
      await popup.close()
      clickedSource = undefined
    }
    expect(officialRequests).toEqual(requestUrls)
    await expect(page.locator('iframe')).toHaveCount(0)
    clickedSource = 'https://github.com/sponsors/Rajput-xv/button'
    await page.getByRole('button', { name: /Show GitHub Sponsor/ }).click()
    await expect(page.frameLocator('iframe').getByText('Intercepted official citation')).toBeVisible()
    expect(officialRequests).toEqual([...requestUrls, clickedSource])
    await expect(page).toHaveURL(baseURL)
  } finally {
    expect(violations).toEqual([])
  }
})

test('Hindi works on a narrow screen and preserves the form across switches', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./')
  const hindi = page.getByRole('button', { name: 'हिन्दी' })
  await hindi.click()
  await expect(hindi).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('पैन, दसवीं का प्रमाणपत्र और बैंक खाता').click()
  await page.getByLabel('पूरा नाम').first().fill(correctName)
  await page.locator('[name=intended-dob]').fill(dob)
  await page.locator('[name=pan-name]').fill(aadhaarName)
  await page.locator('[name=pan-dob]').fill(dob)
  await page.getByRole('button', { name: 'मिलान करें' }).click()
  await expect(page.getByText(/पैन में सुधार के लिए/)).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.locator('[name=pan-name]')).toHaveValue(aadhaarName)
  await expect(page.getByText(/There’s no verified order/)).toBeVisible()
})
