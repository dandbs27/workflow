import { test, expect } from '@playwright/test'

test('login form supports keyboard navigation and semantic labels', async ({ page }) => {
  const response = await page.goto('/login')
  expect(response?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'С возвращением' })).toBeVisible()

  const email = page.getByLabel('Электронная почта')
  const password = page.getByLabel('Пароль')
  const submit = page.getByRole('button', { name: 'Войти' })
  await expect(email).toHaveAttribute('type', 'email')
  await expect(password).toHaveAttribute('type', 'password')

  await email.focus()
  await expect(email).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(password).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(submit).toBeFocused()
})

test('production security response headers are present', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.status()).toBe(200)
  const headers = response?.headers() ?? {}
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-frame-options']).toBe('DENY')
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
})
