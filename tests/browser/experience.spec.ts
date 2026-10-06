import { test, expect } from '@playwright/test'

test('home, navigation and responsive width', async ({ page }, testInfo) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: '모든 색에는 이야기가 있습니다.' }),
  ).toBeVisible()
  await expect(page.locator('.home-colors .color-card')).toHaveCount(6)
  const dimensions = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
  }))
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport)
  await page.screenshot({
    path: `test-results/home-${testInfo.project.name}.png`,
    fullPage: true,
  })
  if (testInfo.project.name === 'mobile') {
    await page.getByLabel('메뉴 열기').click()
    await page
      .getByRole('navigation', { name: '모바일 주 메뉴' })
      .getByRole('link', { name: '컬러 사전', exact: true })
      .click()
    await expect(page).toHaveURL(/\/dictionary$/)
    await expect(page.locator('.mobile-menu')).not.toHaveAttribute('open')
  }
})

test('dictionary search supports aliases, initials, empty results and copying', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read'])
  await page.goto('/dictionary')
  const search = page.getByRole('combobox', { name: '컬러 사전 검색' })
  await search.fill('ㅅㅎ')
  await expect(page.locator('.color-card')).toHaveCount(1)
  await expect(page.locator('.color-card')).toContainText('심해 블루')
  await search.fill('아무것도없는단어')
  await expect(page.getByText('아직 기록하지 않은 색이에요.')).toBeVisible()
  await page.getByRole('button', { name: '검색어 지우기' }).click()
  await expect(page.locator('.color-card')).toHaveCount(12)
  await search.fill('Peach')
  await expect(page.locator('.color-card')).toHaveCount(1)
  await page.locator('.color-card').click()
  await expect(
    page.getByRole('heading', { name: '피치 더스트', exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: /HEX/ }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'HEX 복사 완료' }),
  ).toBeVisible()
  await expect(page.locator('.outlink-card')).toHaveAttribute(
    'rel',
    'noopener noreferrer',
  )
})

test('all eight quiz paths resolve and result URLs are shareable', async ({
  page,
}) => {
  test.setTimeout(180_000)
  const expected = [
    ['오트 크림', '버터 옐로'],
    ['포레스트 그린', '세이지 그린'],
    ['로즈 페탈', '피치 더스트'],
    ['심해 블루', '라벤더 미스트'],
  ]
  for (let q1 = 0; q1 < 4; q1++) {
    for (let q2 = 0; q2 < 2; q2++) {
      await page.goto('/my-color')
      await page
        .getByRole('button', { name: '나의 컬러 찾기', exact: true })
        .click()
      await page.locator('.quiz-options button').nth(q1).click()
      await expect(page.locator('.quiz-progress')).toContainText('QUESTION 02')
      await expect(page.locator('.quiz-options button')).toHaveCount(2)
      await page.locator('.quiz-options button').nth(q2).click()
      await expect(page).toHaveURL(/\/my-color\/result\//)
      await expect(page.locator('.result-copy h2')).toHaveText(expected[q1][q2])
      await page.reload()
      await expect(page.locator('.result-copy h2')).toHaveText(expected[q1][q2])
      const title = await page.title()
      expect(title).toContain(`나의 컬러는 ${expected[q1][q2]}`)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
        'content',
        title,
      )
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        await page.locator('.result-copy p').innerText(),
      )
    }
  }
  const imageURL = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content')
  expect(imageURL).toContain('/api/quiz/share?')
  const image = await page.request.get(imageURL!)
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toContain('image/png')
  const bytes = await image.body()
  expect(bytes.readUInt32BE(16)).toBe(1200)
  expect(bytes.readUInt32BE(20)).toBe(630)
})

test('gallery filters, modal navigation and keyboard close', async ({
  page,
}) => {
  await page.goto('/gallery')
  await expect(page.locator('.gallery-card')).toHaveCount(6)
  await expect
    .poll(() =>
      page
        .locator('.gallery-image img')
        .first()
        .evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
  await page.getByRole('button', { name: '자연의 색', exact: true }).click()
  await expect(page.locator('.gallery-card')).toHaveCount(2)
  const card = page.locator('.gallery-card').first()
  await card.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const firstTitle = await dialog.locator('h2').innerText()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('h2')).not.toHaveText(firstTitle)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(card).toBeFocused()
})

test('result sharing falls back to link copy and story content is searchable', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write'])
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'share', { value: undefined }),
  )
  await page.goto('/my-color/result/your-moment/morning/choice-1')
  await page.getByRole('button', { name: '나의 색 공유하기' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: '결과 링크를 복사했습니다.' }),
  ).toBeVisible()
  await page.goto('/stories')
  await page.getByRole('searchbox', { name: '이야기 검색' }).fill('그림자')
  await page.getByRole('button', { name: '검색', exact: true }).click()
  await expect(page.locator('.story-card')).toHaveCount(2)
  await page
    .locator('.story-card')
    .filter({ hasText: '그림자도 색으로 기록할 수 있을까' })
    .click()
  await expect(page.locator('.content-heading h1')).toHaveText(
    '그림자도 색으로 기록할 수 있을까',
  )
  await expect(page.locator('.prose')).toContainText(
    '그림자는 늘 검정으로만 보이지 않습니다.',
  )
})

test('public pages fit 360, 768, 1024 and 1920 pixel viewports', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'Viewport sweep is independent of the device preset',
  )
  for (const path of [
    '/',
    '/dictionary',
    '/gallery',
    '/stories',
    '/pages/about',
    '/my-color/result/your-moment/morning/choice-1',
  ]) {
    await page.goto(path)
    for (const width of [360, 768, 1024, 1920]) {
      await page.setViewportSize({ width, height: 1000 })
      const documentWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      )
      expect(documentWidth, `${path} at ${width}px`).toBeLessThanOrEqual(width)
    }
  }
})
