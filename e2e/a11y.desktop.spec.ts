import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

/** Automated accessibility check (WCAG 2.1 AA rules) on the main screens, light and dark. */
for (const theme of ['light', 'dark'] as const) {
  test(`no accessibility violations — ${theme}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('taskline:prefs', JSON.stringify({ theme: t })), theme)
    await page.goto('/')
    for (const t of ['Send invoice', 'Review pull request']) {
      await page.getByLabel('Task title').fill(t)
      await page.getByLabel('Task title').press('Enter')
    }
    await page.getByRole('checkbox', { name: /Send invoice/ }).check()
    await expect(page.getByRole('region', { name: /Completed/ })).toBeVisible()
    await page.waitForTimeout(400)
    const list = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(list.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])

    await page.getByRole('button', { name: 'Settings' }).click()
    await page.waitForTimeout(400)
    const settings = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(settings.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([])
  })
}
