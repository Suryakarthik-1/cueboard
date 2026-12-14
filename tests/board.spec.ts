import AxeBuilder from '@axe-core/playwright'
import { resolve } from 'node:path'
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

test('creates and edits a release, keeps changes on refresh', async ({ page }) => {
  await page.goto(process.env.CUEBOARD_URL ?? '/')
  await page.getByRole('button', { name: 'Add release' }).click()
  const editor = page.getByRole('dialog')
  await editor.getByRole('button', { name: 'Add release' }).click()
  await expect(editor).toBeVisible()
  await editor.getByLabel('Title').fill('Test Screening')
  await editor.getByLabel('Format').selectOption('Short film')
  await editor.getByLabel('Next step').fill('Upload subtitles')
  await editor.getByRole('button', { name: 'Add release' }).click()
  const item = page.getByRole('listitem').filter({ hasText: 'Test Screening' })
  await expect(item).toContainText('Upload subtitles')
  await item.getByRole('button', { name: 'Edit Test Screening' }).click()
  await editor.getByLabel('Status').selectOption('Scheduled')
  await editor.getByRole('button', { name: 'Save changes' }).click()
  await page.reload()
  await expect(item).toContainText('Scheduled')
})

test('studio cues open the next release and isolate overdue work', async ({ page }) => {
  await page.goto(process.env.CUEBOARD_URL ?? '/')
  await page.getByRole('button', { name: /Next release Glass Hours/ }).click()
  const editor = page.getByRole('dialog')
  await expect(editor.getByLabel('Title')).toHaveValue('Glass Hours')
  await editor.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('button', { name: /Needs attention 1 overdue/ }).click()
  await expect(page.getByText('Soft Signal', { exact: true })).toBeVisible()
  await expect(page.getByText('Violet Receiver', { exact: true })).toBeHidden()
  await page.getByRole('button', { name: 'Clear overdue filter' }).click()
  await expect(page.getByText('Violet Receiver', { exact: true })).toBeVisible()
})

test('suggests an editable next step for the selected format and status', async ({ page }) => {
  await page.goto(process.env.CUEBOARD_URL ?? '/')
  await page.getByRole('button', { name: 'Add release' }).click()
  const editor = page.getByRole('dialog')
  await editor.getByLabel('Format').selectOption('Short film')
  await editor.getByLabel('Status').selectOption('Scheduled')
  await editor.getByRole('button', { name: 'Suggest a next step' }).click()
  await expect(editor.getByLabel('Next step')).toHaveValue('Check the premiere link and subtitles')
  await editor.getByLabel('Next step').fill('Send the premiere link to the crew')
  await expect(editor.getByRole('button', { name: 'Suggest a next step' })).toBeDisabled()
})

test('fits narrow layouts, exposes touch targets and opens the editor by keyboard', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(process.env.CUEBOARD_URL ?? '/')
  await page.getByText('Glass Hours', { exact: true }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    for (const control of [page.getByRole('button', { name: 'Add release' }), page.getByLabel('Format'), page.getByRole('button', { name: 'Edit Glass Hours' })]) {
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    }
    const directory = process.env.CUEBOARD_SHOTS
    if (directory && (width === 390 || width === 1440)) {
      await page.screenshot({ path: resolve(directory, `${width}.png`), fullPage: width === 1440 })
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to releases' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: /Next release Glass Hours/ })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: /Needs attention 1 overdue/ })).toBeFocused()
  await page.keyboard.press('Tab')
  const add = page.getByRole('button', { name: 'Add release' })
  await expect(add).toBeFocused()
  await page.keyboard.press('Enter')
  const editor = page.getByRole('dialog')
  await expect(editor.getByLabel('Title')).toBeFocused()
  const entryOpacity = await editor.evaluate(el => {
    const entry = el.getAnimations().find(animation => animation instanceof CSSAnimation && animation.animationName === 'editor-in')
    if (!entry) return getComputedStyle(el).opacity
    entry.pause()
    entry.currentTime = 0
    const opacity = getComputedStyle(el).opacity
    entry.finish()
    return opacity
  })
  expect(entryOpacity).toBe('1')
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  if (process.env.CUEBOARD_SHOTS) await page.screenshot({ path: resolve(process.env.CUEBOARD_SHOTS, 'editor.png') })
  await page.keyboard.press('Escape')
  await expect(editor).toBeHidden()
  await expect(add).toBeFocused()
  expect(errors).toEqual([])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.signal-trace')).toHaveCSS('animation-name', 'none')
  await expect(page.getByRole('group', { name: 'Release date view' }).evaluate(el => getComputedStyle(el, '::before').transitionDuration)).resolves.toBe('0s')
})