import { test, expect } from '@playwright/test'
test('navigate to the growth chart, change size and scale, hide and restore curves', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Labs', exact: true }).click()
  await expect(page.locator('h2')).toHaveText('Complexity Visualizer')
  await page.getByLabel('Input size', { exact: true }).press('End')
  await expect(page.getByText('Growth at n = 64')).toBeVisible()
  await page.getByRole('button', { name: 'Linear', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Factorial', exact: true }).check()
  await expect(page.locator('.chartCard path')).toHaveCount(8)
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('.chartCard path')).toHaveCount(7)
  await page.screenshot({ path: 'test-results/growth.png', fullPage: true })
})
test('predict from the current trace and switch back to playback', async ({ page }) => {
  await page.goto('/#/labs/predict')
  await page.getByRole('button', { name: '3', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Correct.')
  await page.getByText('Show next step').click()
  await page.getByText('Search left', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Search right')
  await page.getByText('Show next step').click()
  await page.getByText('Exit prediction').click()
  await expect(page.getByLabel('Timeline')).toHaveValue('2')
  await page.getByRole('button', { name: 'Predict the next step' }).click()
  await page.getByLabel('Array A').fill('1,2,3')
  await page.getByRole('button', { name: 'Apply' }).click()
  await page.getByText('Reveal answer').click()
  await expect(page.getByRole('status')).toContainText('Answer · 1')
  await page.screenshot({ path: 'test-results/predict.png', fullPage: true })
  await page.getByLabel('Prediction algorithm').selectOption('10')
  await expect(page.locator('.challenge')).toBeVisible()
})
test('all brute-force pairs finish with matching results and custom input works', async ({ page }) => {
  await page.goto('/#/labs/brute-force')
  const methods = [
    'Kadane’s algorithm',
    'Sliding window',
    'Two pointers',
    'Complement lookup',
    'Monotonic stack',
  ]
  for (let i = 0; i < 5; i++) {
    await page.locator('.labOptions select').first().selectOption(String(i))
    await expect(page.locator('.raceCard h3').last()).toHaveText(methods[i])
    await page.getByLabel('Timeline').press('End')
    await expect(page.locator('.raceResult')).toHaveCount(2)
    const outputs = await page.locator('.raceResult').allTextContents()
    expect(outputs.length).toBe(2)
    expect(outputs[0]).toBe(outputs[1])
  }
  await page.getByLabel('Array A').fill('2,2,3')
  await page.getByText('Apply', { exact: true }).click()
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.raceResult').first()).toContainText('3, 3, -1')
  await page.screenshot({ path: 'test-results/race.png', fullPage: true })
})
test('memory presents actual state changes and address navigation', async ({ page }) => {
  await page.goto('/#/labs/memory')
  await page.locator('.allocations button').nth(1).click()
  await expect(page.locator('.memoryDetail')).toContainText('0x1004')
  await page.getByText('Linked nodes', { exact: true }).click()
  await page.locator('.allocations button').first().click()
  await page.getByText('Follow next', { exact: false }).click()
  await expect(page.locator('.memoryDetail')).toContainText('holds 7')
  await page.getByLabel('Next step').click()
  await page.screenshot({ path: 'test-results/memory.png', fullPage: true })
  await page.getByLabel('Timeline').press('End')
  await expect(page.locator('.memoryEmpty')).toContainText('No live heap blocks')
  await page.getByText('Recursive calls', { exact: true }).click()
  await page.getByLabel('Next step').click()
  await expect(page.locator('.frameList>div')).toHaveCount(2)
})
test('find a bug, predict the error and fix it', async ({ page }) => {
  await page.goto('/#/labs/debug')
  await page.getByRole('button', { name: /Line 1 / }).click()
  await expect(page.getByRole('status')).toContainText('Check another')
  await page.getByRole('button', { name: /Line 2 / }).click()
  await page.getByText('0', { exact: true }).click()
  await page.getByText('best = len(a)', { exact: true }).click()
  await expect(page.getByText(/Try another repair/)).toBeVisible()
  await page.getByText('best = a[0]', { exact: true }).click()
  await expect(page.locator('.raceResult')).toContainText('-3')
  await page.getByText('View original').click()
  await expect(page.locator('.badLine')).toContainText('best = 0')
  await page.getByText('Next challenge').click()
  await expect(page.locator('h3')).toContainText('missing last candidate')
})
test('search finds labs and small screens fit all five tools', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 })
  await page.goto('/')
  await page.getByLabel('Search topics').click()
  await page.getByPlaceholder(/Search modules/).fill('find the bug')
  await page.keyboard.press('Enter')
  await expect(page.locator('h2')).toHaveText('Find the Bug')
  await page.getByLabel('Toggle theme').click()
  for (const slug of ['debug', 'complexity', 'brute-force', 'memory', 'predict']) {
    await page.goto('/#/labs/' + slug)
    await expect(page.locator('.labNav .active')).toHaveAttribute('href', new RegExp('/' + slug + '$'))
    expect(await page.evaluate(() => document.documentElement.scrollWidth), slug).toBeLessThanOrEqual(
      375,
    )
    await page.screenshot({ path: 'test-results/phone-' + slug + '.png' })
  }
})
test('lesson links select the corresponding lab and survive a reload', async ({ page }) => {
  await page.goto('/#/modules/recursion/problem/factorial')
  await page.getByText('Explore memory →').click()
  await expect(page.getByText('Recursive calls', { exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.reload()
  await expect(page.getByText('Recursive calls', { exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.goto('/#/modules/arrays/problem/two-sum')
  await page.getByText('Brute force vs optimized →').click()
  await expect(page.locator('.labOptions select').first()).toHaveValue('3')
  await page.goto('/#/modules/trees')
  await page.getByText('Find the bug in Trees').click()
  await expect(page.getByLabel('Challenge', { exact: true })).toHaveValue('9')
})
