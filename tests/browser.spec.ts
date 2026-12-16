import { test, expect } from '@playwright/test'
test('preview, playback, theme persistence and keyboard search', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await page.screenshot({ path: 'test-results/home.png' })
  await page.getByLabel('Next step').click()
  await page.getByLabel('Restart').click()
  await expect(page.locator('.counter')).toContainText('Step 1 of')
  await page.getByLabel('Toggle theme').click()
  await page.reload()
  await expect(page.locator('html')).toHaveClass('dark')
  await page.keyboard.press('Control+k')
  await page.getByPlaceholder('Search modules, problems, concepts…').fill('BINARY search')
  await page.keyboard.press('Enter')
  await expect(page.locator('h2')).toHaveText('Binary search')
  await page.getByLabel('Next step').click()
  await page.screenshot({ path: 'test-results/lesson.png' })
  await page.getByLabel('Language').selectOption('Python')
  await expect(page.locator('.activeLine')).toContainText('mid =')
  await expect(page.locator('.inspector')).toContainText('mid = 3')
  await page.getByLabel('Previous step').click()
  await expect(page.locator('.inspector')).toContainText('Step 1')
  await page.getByLabel('Array A').fill('4,2')
  await page.getByText('Apply', { exact: true }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Reset example').click()
  await expect(page.getByLabel('Array A')).toHaveValue('4, 8, 12, 16, 23, 42, 55')
  await page.getByLabel('Speed').selectOption('2')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await page.getByLabel('Pause').click()
  const message = await page.locator('.inspector').textContent()
  await page.waitForTimeout(600)
  expect(await page.locator('.inspector').textContent()).toBe(message)
})
test('mobile and comparison', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.locator('h1').waitFor()
  await page.screenshot({ path: 'test-results/mobile.png' })
  await page.locator('.copy a').last().click()
  await page.getByLabel('Comparison').selectOption('3')
  await page.getByLabel('Next step').click()
  await expect(page.locator('.inspector h4')).toHaveCount(3)
  await page.getByLabel('Restart').click()
  await expect(page.locator('.inspector h4').first()).toContainText('Step 1')
  await page.goto('/#/modules/graphs/problem/breadth-first-search')
  await page.getByLabel('Next step').click()
  await page.screenshot({ path: 'test-results/graph.png', fullPage: true })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
})
test('direct links and all controls across modules', async ({ page }) => {
  test.setTimeout(90000)
  const failures: string[] = []
  page.on('pageerror', (e) => failures.push(e.message))
  await page.goto('/#/modules')
  const paths = await page
    .locator('.moduleCard')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  expect(paths.length).toBe(14)
  for (const path of paths) {
    await page.goto('/' + path)
    await expect(page.getByText('Quick revision', { exact: true })).toBeVisible()
    const problems = await page
      .locator('main a[href*="/problem/"]')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    expect(problems.length).toBe(5)
    for (const url of problems) {
      await page.goto('/' + url)
      await expect(page.locator('.codePanel')).toBeVisible()
      await page.getByLabel('Next step').click()
      await page.getByLabel('Timeline').press('End')
      await expect(page.locator('.result')).toBeVisible()
      await page.getByText('Try edge case').click()
      await expect(page.getByRole('alert')).toHaveCount(0)
      await page.getByLabel('Timeline').press('End')
      await expect(page.locator('.result')).toBeVisible()
    }
  }
  expect(failures).toEqual([])
})
test('interactive board and concept routes', async ({ page }) => {
  await page.goto('/#/modules/backtracking/problem/n-queens')
  await page.getByLabel('Next step').click()
  await page.getByLabel('Test row 0 column 1').click()
  await expect(page.getByText('Blocked by the queen in row 0.')).toBeVisible()
  await page.goto('/#/modules/arrays/concept/insertion')
  await page.getByLabel('Next step').click()
  await expect(page.locator('.gap.cell')).toHaveCount(1)
  await page.getByLabel('Previous step').click()
  await expect(page.locator('.gap.cell')).toHaveCount(0)
  await page.goto('/#/modules/trees/concept/tree-insertion-and-deletion')
  await page.getByLabel('Next step').click()
  await expect(page.locator('.nodes circle')).toHaveCount(7)
})
test('matrix editing, copy, language state and comparison presets', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#/modules/graphs/problem/minimum-spanning-tree')
  await page.getByText('Edit edge weights').click()
  await page.getByLabel('Edge 0 to 1').fill('9')
  await expect(page.getByLabel('Edge 1 to 0')).toHaveValue('9')
  await page.getByRole('button', { name: 'Apply' }).click()
  await page.getByLabel('Next step').click()
  const message = await page.locator('.inspector').textContent()
  for (const lang of ['C++', 'Python', 'Java', 'JavaScript', 'C', 'Pseudocode']) {
    await page.getByLabel('Language').selectOption(lang)
    expect(await page.locator('.inspector').textContent()).toBe(message)
    await expect(page.locator('.activeLine')).toHaveCount(1)
  }
  await page.getByLabel('Language').selectOption('Python')
  await page.getByLabel('Copy code').click()
  await expect(page.getByText('Copied', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('a = [0, 9, 5')
  await page.getByText('Compare', { exact: true }).click()
  for (let i = 0; i < 7; i++) {
    await page.getByLabel('Comparison').selectOption(String(i))
    await page.getByLabel('Timeline').press('End')
    await expect(page.locator('.result')).toHaveCount(i === 3 ? 3 : 2)
  }
})
test('phone width routes and small tablet layouts', async ({ page }) => {
  for (const width of [375, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of [
      '',
      'modules',
      'compare',
      'modules/trees',
      'modules/dynamic-programming/problem/edit-distance',
      'modules/heaps-and-priority-queues/problem/running-median',
      'modules/linked-lists/problem/reverse-nodes-in-k-groups',
    ]) {
      await page.goto('/#/' + path)
      await page.waitForSelector('h1,h2')
      if (path.includes('problem')) await page.getByLabel('Next step').click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(
        width,
      )
    }
  }
})

test('topic definitions and examples are accessible from the catalog and lessons', async ({ page }) => {
  await page.goto('/#/modules')
  await expect(page.getByRole('region', { name: 'What is DSA?' })).toContainText(
    'Data Structures and Algorithms',
  )
  await page.locator('.moduleCard').filter({ hasText: 'Searching' }).click()
  const definition = page.getByRole('region', { name: 'Definition' })
  await expect(definition).toContainText('Searching is the process')
  await page.locator('main a[href*="/concept/binary-search"]').click()
  await expect(definition).toContainText('sorted sequence')
  await expect(definition).toContainText('Example')
  await page.getByText('Open solved problem').click()
  await page.getByText('Topic definition · Binary search').click()
  await expect(definition).toContainText('middle element')
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.getByLabel('Open sidebar')).toBeVisible()
  await page.getByLabel('Toggle theme').click()
  await expect(definition).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

test('tree traversal selector updates playback and keeps the custom tree', async ({ page }) => {
  await page.goto('/#/modules/trees/concept/inorder-preorder-and-postorder-traversal')
  const order = page.getByLabel('Traversal order')
  const timeline = page.getByLabel('Timeline')
  await expect(order).toHaveValue('1')
  await page.getByLabel('Level order', { exact: true }).fill('8,3,9,-100,5')
  for (const [label, result] of [
    ['Preorder', '8, 3, 5, 9'],
    ['Inorder', '3, 5, 8, 9'],
    ['Postorder', '5, 3, 9, 8'],
  ]) {
    await order.selectOption({ label })
    await expect(timeline).toHaveValue('0')
    await expect(page.locator('.visual h4').first()).toContainText(label)
    await timeline.press('End')
    await expect(page.locator('.result')).toHaveText('Output ' + result)
  }
  await page.getByLabel('Random input').click()
  await expect(order).toHaveValue('2')
  await page.goto('/#/modules/trees/concept/level-order-traversal')
  await expect(order).toHaveValue('3')
  await timeline.press('End')
  await expect(page.locator('.result')).toHaveText('Output 4, 2, 6, 1, 3, 5, 7')
})

test('FIFO follows equal values through enqueue, dequeue, rewind and underflow', async ({ page }) => {
  await page.goto('/#/modules/queue/concept/fifo-principle')
  const commands = page.getByRole('textbox', { name: 'Commands' })
  await commands.fill('7,7,0,8,0,0,0')
  await page.getByRole('button', { name: 'Apply' }).click()
  const next = page.getByLabel('Next step')
  const lane = page.locator('.queueLane')
  const removed = page.locator('.queueHistory .queueTile')
  await expect(lane).toHaveText('Empty queue')
  await next.click()
  await expect(lane.locator('.queueFront')).toBeVisible()
  await expect(lane.locator('.queueRear')).toBeVisible()
  await next.click()
  await expect(lane.locator('small')).toHaveText(['#0', '#1'])
  await next.click()
  await expect(lane.locator('small')).toHaveText(['#1'])
  await expect(removed).toHaveText(['7'])
  await page.getByLabel('Previous step').click()
  await expect(removed).toHaveCount(0)
  await next.click()
  await next.click()
  await expect(lane.locator('.queueTile')).toHaveText(['7', '8'])
  await page.getByLabel('Timeline').press('End')
  await page.getByLabel('Previous step').click()
  await expect(lane).toContainText('returns −1')
  await expect(removed).toHaveText(['7', '7', '8'])
  await page.setViewportSize({ width: 360, height: 740 })
  for (const concept of ['enqueue', 'dequeue']) {
    await page.goto('/#/modules/queue/concept/' + concept)
    await commands.fill('1,2,3,4,5,6,7,8,9,10,11,12,13,14')
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByLabel('Timeline').press('End')
    await expect(lane.locator('.queueSlot')).toHaveCount(14)
    await expect
      .poll(() => page.locator('.queueView').evaluate((el) => el.scrollWidth <= el.clientWidth))
      .toBe(true)
  }
})
