import { expect, test } from '@playwright/test'

// CH-07a: the cheapest proof that the browser suite starts the real product
// against the dedicated e2e database, not a mocked router or a jsdom tree.

test.describe(
  'smoke',
  { tag: ['@CH-07a', '@AT-1'] },
  () => {
    test('the landing page renders at the root', async ({ page }) => {
      await page.goto('/')

      expect(new URL(page.url()).pathname).toBe('/')
      // Staying on / is not enough: the landing page must actually render, not 500.
      const hero = page.getByRole('region', { name: 'Plan your room before you buy.' })
      await expect(
        hero.getByRole('heading', {
          level: 1,
          name: 'Plan your room before you buy.',
        }),
      ).toBeVisible()
      await expect(hero.getByRole('link', { name: 'Create a room' })).toHaveAttribute(
        'href',
        '/rooms/new',
      )
      await expect(hero.getByRole('link', { name: 'Browse catalog' })).toHaveAttribute(
        'href',
        '/catalog',
      )
    })

    test('the health endpoint reports ok', async ({ request }) => {
      const response = await request.get('/api/health')

      expect(response.status()).toBe(200)
      expect(await response.json()).toEqual({ status: 'ok' })
    })
  },
)
