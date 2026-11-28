import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Add your first task' })).toBeVisible()
})

test('add with the sheet, then act on a task from its menu', async ({ page }) => {
  await page.getByRole('button', { name: 'Add your first task' }).click()
  const sheet = page.getByRole('dialog', { name: 'New task' })
  await expect(sheet.getByLabel('Title')).toBeFocused()
  await sheet.getByRole('button', { name: 'Tomorrow' }).click()
  await sheet.getByLabel('Title').fill('Book flights')
  await sheet.getByRole('button', { name: 'Add task' }).click()
  await expect(page.getByRole('region', { name: /Upcoming/ }).getByText('Tomorrow')).toBeVisible()

  await page.getByRole('button', { name: 'More actions for Book flights' }).click()
  await page.getByRole('button', { name: 'Move to today' }).click()
  await expect(page.getByRole('region', { name: /^Today/ }).getByText('Book flights')).toBeVisible()

  await page.getByRole('button', { name: 'More actions for Book flights' }).click()
  await page.getByRole('button', { name: 'Edit task' }).click()
  await page.getByRole('dialog', { name: 'Edit task' }).getByLabel('Title').fill('Book flights to Goa')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Book flights to Goa')).toBeVisible()

  await page.getByRole('button', { name: 'More actions for Book flights to Goa' }).click()
  await page.getByRole('button', { name: 'Mark as done' }).click()
  await expect(page.getByText('All done. Nice work!')).toBeVisible()

  await page.getByRole('button', { name: 'More actions for Book flights to Goa' }).click()
  await page.getByRole('button', { name: 'Delete task' }).click()
  await expect(page.getByText('Deleted “Book flights to Goa”')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByText('Book flights to Goa')).toBeVisible()
})

test('an empty title is refused in the sheet', async ({ page }) => {
  await page.getByRole('button', { name: 'Add your first task' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Add task' }).click()
  await expect(page.getByRole('alert')).toHaveText('Give the task a title first.')
})

test('swipe left to delete', async ({ page }) => {
  await page.getByRole('button', { name: 'Add your first task' }).click()
  await page.getByRole('dialog').getByLabel('Title').fill('Swipe me')
  await page.getByRole('dialog').getByRole('button', { name: 'Add task' }).click()
  const card = page.locator('[data-task-row]').first()
  const box = (await card.boundingBox())!
  const y = box.y + box.height / 2
  const fire = (type: string, x: number) => card.dispatchEvent(type, { pointerType: 'touch', pointerId: 7, clientX: x, clientY: y, bubbles: true, isPrimary: true })
  await fire('pointerdown', box.x + box.width - 20)
  for (let x = box.x + box.width - 40; x > box.x + 40; x -= 30) await fire('pointermove', x)
  await fire('pointerup', box.x + 40)
  await expect(page.getByText('Deleted “Swipe me”')).toBeVisible()
})

test('search and settings screens', async ({ page }) => {
  for (const t of ['Pay rent', 'Call mum']) {
    await page.getByRole('button', { name: /Add (your first )?task/ }).click()
    await page.getByRole('dialog').getByLabel('Title').fill(t)
    await page.getByRole('dialog').getByRole('button', { name: 'Add task' }).click()
  }
  await page.getByRole('button', { name: 'Search tasks' }).click()
  await page.getByRole('searchbox', { name: 'Search tasks' }).fill('rent')
  await expect(page.getByText('1 task matches “rent”')).toBeVisible()
  await page.getByRole('button', { name: 'Close search' }).click()
  await expect(page.getByText('Call mum')).toBeVisible()

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Dark' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Back to tasks' }).click()
  await expect(page.getByRole('button', { name: 'Add task' })).toBeVisible()
})
