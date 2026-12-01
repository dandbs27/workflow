import { expect, test } from '@playwright/test'

const publicPages = [
  ['/', 'Поддержка, в которой ничего не теряется'],
  ['/faq', 'Частые вопросы'],
  ['/help', 'Центр помощи'],
  ['/articles', 'Статьи и руководства'],
  ['/articles/creating-requests', 'Как создать заявку в WorkFlow'],
  ['/articles/assignment-and-statuses', 'Назначение исполнителя и статусы'],
  ['/articles/roles-and-access', 'Роли и доступ в WorkFlow']
] as const

test('public pages return meaningful SSR HTML and unique canonical URLs without login', async ({ request }) => {
  const canonicals = new Set<string>()
  for (const [path, heading] of publicPages) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    const html = await response.text()
    expect(html, `${path} should contain its heading in the first HTML response`).toContain(heading)
    expect(html).toMatch(/<title>[^<]+<\/title>/)
    const canonical = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1]
    expect(canonical, `${path} canonical`).toBeTruthy()
    canonicals.add(canonical!)
  }
  expect(canonicals.size).toBe(publicPages.length)
})

test('unknown articles and unknown public paths return 404', async ({ request }) => {
  expect((await request.get('/articles/not-a-real-article')).status()).toBe(404)
  expect((await request.get('/not-a-real-page')).status()).toBe(404)
})

test('robots and sitemap are served', async ({ request }) => {
  const robots = await request.get('/robots.txt')
  expect(robots.status()).toBe(200)
  expect(await robots.text()).toContain('Sitemap:')
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.status()).toBe(200)
  expect(await sitemap.text()).toContain('/articles/creating-requests')
})

test('public help page hydrates without hydration mismatch warnings', async ({ page }) => {
  const hydrationErrors: string[] = []
  page.on('console', message => {
    if ((message.type() === 'error' || message.type() === 'warning') && /hydration|mismatch/i.test(message.text())) hydrationErrors.push(message.text())
  })
  await page.goto('/help')
  await expect(page.getByRole('heading', { name: 'Центр помощи' })).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(hydrationErrors).toEqual([])
})
