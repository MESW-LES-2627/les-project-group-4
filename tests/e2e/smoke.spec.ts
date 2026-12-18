import { expect, test } from '@playwright/test'

// CH-07a: the cheapest proof that the browser suite starts the real product
// against the dedicated e2e database, not a mocked router or a jsdom tree.

test.describe(
  'smoke',
  { tag: ['@CH-07a', '@AT-1'] },
  () => {
    test('the home page redirects to the rooms list', async ({ page }) => {
      await page.goto('/')

      await expect(page).toHaveURL(/\/rooms$/)
      // The redirect is not enough: the rooms page must actually render, not 500.
      await expect(
        page.getByRole('heading', { level: 1, name: 'My rooms' }),
      ).toBeVisible()
    })

    test('the health endpoint reports ok', async ({ request }) => {
      const response = await request.get('/api/health')

      expect(response.status()).toBe(200)
      expect(await response.json()).toEqual({ status: 'ok' })
    })
  },
)
