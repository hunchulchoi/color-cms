import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const base = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:9080'
const output = 'output/playwright'
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const go = (path) =>
    page.goto(`${base}${path}`, { waitUntil: 'networkidle', timeout: 60_000 })

  await go('/demo-login')
  await page.locator('.admin-screen-grid').waitFor()
  assert.equal(await page.locator('.admin-screen-grid a').count(), 5)
  assert.equal(await page.locator('.collections__card-list li').count(), 12)
  const groupTops = await page
    .locator('.collections__group')
    .evaluateAll((nodes) =>
      nodes
        .slice(0, 3)
        .map((node) => Math.round(node.getBoundingClientRect().top)),
    )
  assert.equal(
    new Set(groupTops).size,
    1,
    'Desktop menu groups must share a row',
  )
  await page.screenshot({
    path: `${output}/admin-dashboard.png`,
    fullPage: true,
  })

  await go('/admin/collections/dictionary/create')
  const field = page.locator('.admin-color-field')
  const text = field.locator('input[type="text"]')
  const picker = field.locator('input[type="color"]')
  assert.equal(await picker.count(), 1)
  assert.equal(await text.inputValue(), '', 'An empty HEX must stay empty')
  await text.fill('#AABBCC')
  assert.equal(await picker.inputValue(), '#aabbcc')
  await picker.evaluate((input) => {
    // Native picker changes must reach React's controlled form state.
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    ).set
    setter.call(input, '#4f7b63')
    input.dispatchEvent(new Event('input', { bubbles: true }))
    input.dispatchEvent(new Event('change', { bubbles: true }))
  })
  assert.equal(await text.inputValue(), '#4F7B63')
  await text.fill('#bad-code')
  assert.equal(
    await text.inputValue(),
    '#bad-code',
    'Invalid input must not be silently replaced',
  )
  await text.fill('#4F7B63')
  await field.scrollIntoViewIfNeeded()
  const colorTops = await page
    .locator('#field-colorCode input[type="text"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => Math.round(node.getBoundingClientRect().top)),
    )
  assert.equal(
    new Set(colorTops).size,
    1,
    'HEX, RGB and CMYK must share a desktop row',
  )
  await page
    .locator('#field-colorCode')
    .screenshot({ path: `${output}/admin-color-controls.png` })
  await page.screenshot({
    path: `${output}/admin-color-field.png`,
    fullPage: true,
  })

  await go('/admin/collections/dictionary')
  assert((await page.locator('.admin-color-cell__swatch').count()) > 0)
  await page.screenshot({
    path: `${output}/admin-color-list.png`,
    fullPage: true,
  })

  await go('/admin/globals/site-settings')
  const theme = page.locator('.admin-color-field')
  assert.equal(await theme.count(), 3)
  await theme.first().locator('input[type="text"]').fill('#E1D4C3')
  assert.equal(
    await theme.first().locator('input[type="color"]').inputValue(),
    '#e1d4c3',
  )
  await theme.first().scrollIntoViewIfNeeded()
  const themeTops = await theme.evaluateAll((nodes) =>
    nodes.map((node) => Math.round(node.getBoundingClientRect().top)),
  )
  assert.equal(
    new Set(themeTops).size,
    1,
    'Theme colors must share a desktop row',
  )
  await page
    .locator('#field-theme')
    .screenshot({ path: `${output}/admin-theme-controls.png` })
  await page.screenshot({
    path: `${output}/admin-theme-colors.png`,
    fullPage: false,
  })

  await page.setViewportSize({ width: 390, height: 844 })
  await go('/admin')
  const mobileTops = await page
    .locator('.collections__group')
    .evaluateAll((nodes) =>
      nodes
        .slice(0, 2)
        .map((node) => Math.round(node.getBoundingClientRect().top)),
    )
  assert.equal(
    new Set(mobileTops).size,
    1,
    'Mobile menus should use two compact columns',
  )
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  )
  await page.screenshot({
    path: `${output}/admin-dashboard-mobile.png`,
    fullPage: true,
  })
  await go('/admin/collections/dictionary/create')
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  )
  assert.deepEqual(errors, [])
  console.log(
    'PASS: compact desktop/mobile menus, all native menu entries, HEX/picker synchronization, invalid and empty inputs, dictionary swatches and theme pickers; no content saved',
  )
} finally {
  await browser.close()
}
