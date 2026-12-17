import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const noScroll = async (page: Page) => {
  const overflow = await page.evaluate(() => {
    const main = document.querySelector('main')!
    return {
      page: document.documentElement.scrollHeight - window.innerHeight,
      main: main.scrollHeight - main.clientHeight,
    }
  })
  expect(overflow.page).toBeLessThanOrEqual(0)
  expect(overflow.main).toBeLessThanOrEqual(0)
}

test('host a full party round from the keyboard-friendly UI', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Minute to Win It' })).toBeVisible()
  await expect(page.getByRole('contentinfo')).toContainText('v0.2.0')

  // Browse pages
  await page.getByRole('navigation').getByRole('link', { name: 'Materials' }).click()
  await page.getByRole('searchbox').fill('oreo')
  await expect(page.getByRole('button', { name: /^Cookie/ })).toBeVisible()
  await page.getByRole('navigation').getByRole('link', { name: 'Categories' }).click()
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(17)

  // Theme persists across reloads
  await page.getByLabel('Theme').selectOption('arcade')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'arcade')

  // Team setup
  await page.getByRole('navigation').getByRole('link', { name: 'Home' }).click()
  await page.getByRole('button', { name: /start playing/i }).click()
  await expect(page.getByRole('heading', { name: 'Team setup' })).toBeVisible()
  await page.getByRole('textbox').first().fill('Rockets')
  await page.getByRole('button', { name: 'Start Game' }).click()

  // Pick from a category-filtered list
  await page.goto('/categories')
  await page.getByRole('button', { name: /^Solo/ }).click()
  await page.getByRole('link', { name: /Play Solo games/ }).click()
  await expect(page).toHaveURL(/\/play\?category=Solo/)
  await page.getByRole('list').getByRole('button').first().click()
  await expect(page.getByRole('button', { name: /start timer/i })).toBeVisible()
  await noScroll(page)

  // Timer: 3-2-1 intro, countdown, time's up
  await page.getByRole('button', { name: /start timer/i }).click()
  await expect(page.getByTestId('timer-view')).toContainText('3')
  await page.clock.runFor(3200)
  await expect(page.getByRole('timer')).toHaveAttribute('aria-label', /^(5[89]|60) seconds left$/)
  await page.keyboard.press('Space')
  await expect(page.getByText('Paused')).toBeVisible()
  await page.keyboard.press('Space')
  await page.clock.runFor(51_000)
  await expect(page.getByRole('timer')).toHaveAttribute('aria-label', /^\d seconds left$/)
  await page.clock.runFor(9_000)
  await expect(page.getByRole('alert').filter({ hasText: "TIME'S UP!" })).toBeVisible()

  // Score, leaderboard, winner
  await page.getByRole('button', { name: /^Score / }).click()
  await page
    .getByRole('group', { name: 'Result for Rockets' })
    .getByRole('button', { name: /pass/i })
    .click()

  // Turns mode: the next team plays the same game with a fresh timer
  await page.getByRole('button', { name: /^Next:/ }).click()
  await page.getByRole('button', { name: /start timer/i }).click()
  await page.clock.runFor(70_000)
  await page.getByRole('button', { name: /^Score / }).click()
  await page.getByRole('button', { name: /pass/i }).click()
  await page.getByRole('button', { name: 'Show leaderboard' }).click()
  await expect(page.getByRole('heading', { name: /leaderboard/i })).toBeVisible()
  const column = page.getByRole('article', { name: 'Rockets' })
  await expect(column).toContainText('R1')
  await expect(column).toContainText('+1')
  await page.getByRole('button', { name: /finish game/i }).click()
  await expect(page.getByRole('heading', { name: /Rockets/ })).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible()

  // Resume after reload
  await page.reload()
  await expect(page.getByRole('heading', { name: /Rockets/ })).toBeVisible()
})
