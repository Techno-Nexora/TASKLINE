import { expect, test, type Page } from '@playwright/test'

const addTask = async (page: Page, title: string) => {
  await page.getByLabel('Task title').fill(title)
  await page.getByLabel('Task title').press('Enter')
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome to Taskline' })).toBeVisible()
})

test('add, edit, complete, delete and undo — and it all survives a reload', async ({ page }) => {
  await addTask(page, 'Send invoice to Acme')
  await addTask(page, 'Review pull request')
  await expect(page.getByText('2 open · 0 overdue · 0 due today')).toBeVisible()

  // Edit in place
  await page.getByText('Review pull request').hover()
  await page.getByRole('button', { name: 'Edit Review pull request' }).click()
  await page.getByLabel('Title', { exact: true }).fill('Review pull request #42')
  await page.getByLabel('Title', { exact: true }).press('Enter')
  await expect(page.getByText('Review pull request #42')).toBeVisible()

  // Complete
  await page.getByRole('checkbox', { name: /Send invoice to Acme/ }).check()
  await expect(page.getByRole('region', { name: /Completed/ }).getByText('Send invoice to Acme')).toBeVisible()
  await expect(page.getByText('1 of 2 done')).toBeVisible()

  // Delete and undo
  await page.getByText('Review pull request #42').hover()
  await page.getByRole('button', { name: 'Delete Review pull request #42' }).click()
  await expect(page.getByText('Deleted “Review pull request #42”')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Review pull request #42')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Review pull request #42')).toBeVisible()
  await expect(page.getByRole('region', { name: /Completed/ }).getByText('Send invoice to Acme')).toBeVisible()
})

test('due dates sort tasks into the right sections', async ({ page }) => {
  const iso = (offset: number) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  for (const [title, offset] of [['Late one', -2], ['Due now', 0], ['Later on', 4]] as const) {
    await page.getByLabel('Due date (optional)').fill(iso(offset))
    await addTask(page, title)
  }
  await expect(page.getByRole('region', { name: /Overdue/ }).getByText('2 days overdue')).toBeVisible()
  await expect(page.getByRole('region', { name: /^Today/ }).getByText('Due now')).toBeVisible()
  await expect(page.getByRole('region', { name: /Upcoming/ }).getByText('Later on')).toBeVisible()
  await page.getByRole('button', { name: /^Today/ }).click()
  await expect(page.getByText('1 overdue task')).toBeVisible()
  await page.getByRole('button', { name: 'Show overdue' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Overdue' })).toBeVisible()
})

test('the whole flow works from the keyboard', async ({ page }) => {
  await page.keyboard.press('n')
  await expect(page.getByLabel('Task title')).toBeFocused()
  await page.keyboard.type('Keyboard task')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Second task')
  await page.keyboard.press('Enter')
  await page.locator('body').click({ position: { x: 5, y: 500 } })

  await page.keyboard.press('ArrowDown')
  await expect(page.locator('[data-task-row]').first()).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('region', { name: /Completed/ })).toBeVisible()

  await page.locator('[data-task-row]').first().focus()
  await page.keyboard.press('e')
  await expect(page.getByLabel('Title', { exact: true })).toBeFocused()
  await page.keyboard.press('Escape')

  await page.locator('[data-task-row]').first().focus()
  await page.keyboard.press('Delete')
  await expect(page.getByText(/^Deleted/)).toBeVisible()
  await page.keyboard.press('Control+z')
  await expect(page.getByText(/^Deleted/)).toBeHidden()
  await expect(page.locator('[data-task-row]')).toHaveCount(2)

  await page.keyboard.press('/')
  await expect(page.getByLabel('Search tasks')).toBeFocused()
  await page.keyboard.press('Escape')
  await page.locator('body').click({ position: { x: 5, y: 500 } })
  await page.keyboard.press('?')
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.keyboard.press('5')
  await expect(page.getByRole('heading', { level: 1, name: 'Completed' })).toBeVisible()
})

test('search, sort and clear completed', async ({ page }) => {
  for (const t of ['Banana bread', 'Apple pie', 'Cherry tart']) await addTask(page, t)
  await page.getByLabel('Search tasks').fill('pie')
  await expect(page.getByText('1 task matches “pie”')).toBeVisible()
  await expect(page.locator('mark')).toHaveText('pie')
  await page.getByRole('button', { name: 'Clear search' }).first().click()
  await page.getByLabel('Sort').selectOption('az')
  await expect(page.locator('.task__title').first()).toHaveText('Apple pie')
  await page.getByRole('checkbox', { name: /Apple pie/ }).check()
  await page.getByRole('button', { name: 'Clear completed' }).click()
  await expect(page.getByText('Cleared 1 completed task')).toBeVisible()
  await expect(page.getByText('Apple pie')).toBeHidden()
})

test('dark mode, backup export and import', async ({ page, browser }) => {
  await addTask(page, 'Back me up')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: 'Settings' }).click()
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export' }).click()])
  expect(download.suggestedFilename()).toMatch(/^taskline-backup-\d{4}-\d{2}-\d{2}\.json$/)
  const file = await download.path()

  const fresh = await (await browser.newContext()).newPage()
  await fresh.goto('/')
  await fresh.getByRole('button', { name: 'Settings' }).click()
  await fresh.getByTestId('import-input').setInputFiles(file!)
  await expect(fresh.getByText('Imported 1 task.')).toBeVisible()
  await fresh.keyboard.press('Escape')
  await expect(fresh.getByText('Back me up')).toBeVisible()
})

test('opens with no connection after the first visit', async ({ page, context }) => {
  await addTask(page, 'Works offline')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Works offline')).toBeVisible()
  await context.setOffline(false)
})

test('sidebar New task, status cards and no sideways scrolling at any width', async ({ page }) => {
  await page.getByRole('button', { name: 'New task' }).click()
  await expect(page.getByLabel('Task title')).toBeFocused()
  await addTask(page, 'Card check')

  await page.getByRole('button', { name: /^Due today/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible()
  await page.locator('.stat[data-status="done"]').click()
  await expect(page.getByRole('heading', { level: 1, name: 'Completed' })).toBeVisible()

  for (const width of [1920, 1440, 1280, 1024, 900, 820, 768, 600, 430, 390, 360]) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(150)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0)
  }
})
