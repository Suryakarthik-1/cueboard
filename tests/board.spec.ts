import { expect, test } from '@playwright/test'

test('opens to an actionable upcoming queue with sample releases', async ({ page }) => {
  await page.goto(process.env.CUEBOARD_URL ?? '/')
  await expect(page.getByRole('heading', { name: 'Release board' })).toBeVisible()
  await expect(page.getByText('Glass Hours', { exact: true })).toBeVisible()
  await expect(page.getByText('Approve final cover', { exact: true })).toBeVisible()
  await expect(page.getByText('Violet Receiver', { exact: true })).toBeHidden()
})

test('filters past releases by format and status without hiding overdue work', async ({ page }) => {
  await page.goto(process.env.CUEBOARD_URL ?? '/')
  await page.getByRole('button', { name: /Past/ }).click()
  await expect(page.getByText('Overdue', { exact: true })).toBeVisible()
  await page.getByLabel('Format').selectOption('Short film')
  await expect(page.getByText('Violet Receiver', { exact: true })).toBeVisible()
  await expect(page.getByText('Soft Signal', { exact: true })).toBeHidden()
  await page.getByLabel('Status').selectOption('In review')
  await expect(page.getByText('No matching releases')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByText('Soft Signal', { exact: true })).toBeVisible()
})
