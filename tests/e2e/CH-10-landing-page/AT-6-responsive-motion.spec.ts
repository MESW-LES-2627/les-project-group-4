import { expect, test } from '@playwright/test'

test(
  'has no horizontal overflow on mobile or desktop widths',
  { tag: ['@CH-10', '@AT-6'] },
  async ({ page }) => {
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await expect(
        page.getByRole('heading', { level: 1, name: 'Plan your room before you buy.' }),
      ).toBeVisible()

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0)
    }
  },
)

test(
  'does not animate the hero entrance when reduced motion is preferred',
  { tag: ['@CH-10', '@AT-6'] },
  async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Plan your room before you buy.' }),
    ).toBeVisible()

    const animated = await page.locator('.landing-enter').evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element)
        return {
          animationName: style.animationName,
          animationDelay: style.animationDelay,
          opacity: style.opacity,
        }
      }),
    )

    expect(animated.length).toBeGreaterThan(0)
    for (const style of animated) {
      expect(style.animationName).toBe('none')
      expect(style.animationDelay).toBe('0s')
      expect(style.opacity).toBe('1')
    }
  },
)
