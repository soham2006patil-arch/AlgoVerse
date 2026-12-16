import { expect, test } from '@playwright/test'

test('About presents the founder, mission, features and public profile links', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'About', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'About AlgoVerse' })).toBeVisible()
  for (const title of [
    'Our Mission',
    'What Makes AlgoVerse Different',
    'Why I Built AlgoVerse',
    'The Vision',
  ]) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
  }
  await expect(page.getByRole('listitem')).toHaveCount(7)
  await expect(
    page.getByRole('heading', { name: 'Designed and developed by Soham Sandeep Patil' }),
  ).toBeVisible()
  await expect(page.getByText(/ITM Skills University/)).toBeVisible()
  await expect(page.getByText('Built by a student, for students.')).toBeVisible()
  for (const [name, href] of [
    ['GitHub', 'https://github.com/soham2006patil-arch'],
    ['LinkedIn', 'https://www.linkedin.com/in/soham-patil-943120259/'],
  ]) {
    const profile = page.getByRole('link', { name, exact: true })
    await expect(profile).toHaveAttribute('href', href)
    await expect(profile).toHaveAttribute('target', '_blank')
    await expect(profile).toHaveAttribute('rel', /noopener/)
  }
  await page.screenshot({ path: 'test-results/about.png', fullPage: true })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByLabel('Toggle theme').click()
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.locator('html')).toHaveClass('dark')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.screenshot({ path: 'test-results/about-mobile.png', fullPage: true })
  await page.getByText('How lessons work').click()
  await expect(page.getByText(/The browser simulates/)).toBeVisible()
  await page.getByRole('link', { name: 'Explore modules' }).click()
  await expect(page.locator('.moduleCard')).toHaveCount(14)
})
