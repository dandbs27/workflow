import { test, expect } from '@playwright/test'

test('login → create request → assign → change status → comment → logout', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Электронная почта').fill('admin@workflow.demo')
  await page.getByLabel('Пароль').fill('workflow2026')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/dashboard/)

  await page.goto('/requests')
  await page.getByRole('button', { name: /Создать заявку/ }).click()
  const title = `E2E заявка ${Date.now()}`
  await page.getByLabel('Название').fill(title)
  await page.getByLabel('Описание').fill('Проверка полного пользовательского сценария.')
  await page.getByRole('dialog').getByRole('button', { name: 'Создать заявку' }).click()
  await page.getByRole('row').filter({ hasText: title }).click()

  const assignee = page.locator('aside.parameters select').nth(0)
  await assignee.selectOption({ label: 'Анна Кузнецова' }).catch(async () => {
    const options = await assignee.locator('option').allTextContents()
    const candidate = options.find(x => x && x !== 'Не назначен')
    if (!candidate) throw new Error('В seed-данных нет активного исполнителя')
    await assignee.selectOption({ label: candidate })
  })
  const status = page.locator('aside.parameters select').nth(2)
  await status.selectOption({ label: 'Назначена' })
  await page.getByLabel('Ваш комментарий').fill('Комментарий из E2E-проверки')
  await page.getByRole('button', { name: 'Отправить комментарий' }).click()
  await expect(page.getByText('Комментарий из E2E-проверки')).toBeVisible()
  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page).toHaveURL(/login/)
  await page.goto('/requests')
  await expect(page).toHaveURL(/login/)
})

test('unknown request entity returns an actual 404 page', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Электронная почта').fill('admin@workflow.demo')
  await page.getByLabel('Пароль').fill('workflow2026')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/dashboard/)
  const response = await page.goto('/requests/999999999')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Такой страницы нет' })).toBeVisible()
})


test('admin can view SLA policy and analytics screens', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Электронная почта').fill('admin@workflow.demo')
  await page.getByLabel('Пароль').fill('workflow2026')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page).toHaveURL(/dashboard/)
  await page.goto('/admin/sla')
  await expect(page.getByRole('heading', { name: 'Настройка SLA' })).toBeVisible()
  await expect(page.getByLabel('Критический')).toBeVisible()
  await expect(page.getByLabel('Высокий')).toBeVisible()
  await expect(page.getByLabel('Обычный')).toBeVisible()
  await expect(page.getByLabel('Низкий')).toBeVisible()
  await page.goto('/admin/analytics')
  await expect(page.getByRole('heading', { name: 'Аналитика' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Проверить SLA' })).toBeVisible()
})
