import { expect, test } from '@playwright/test'

test(
  'every landing page link is keyboard-focusable with a visible focus style',
  { tag: ['@CH-10', '@AT-4'] },
  async ({ page }) => {
    await page.goto('/')

    const links = page.getByRole('link')
    const count = await links.count()
    expect(count).toBeGreaterThanOrEqual(4)
    const expectedTexts = (await links.allTextContents()).map((text) => text.trim()).sort()

    const focusedTexts: string[] = []
    for (let index = 0; index < count; index += 1) {
      await page.keyboard.press('Tab')
      // Let the button's focus ring transition settle before reading styles.
      await page.waitForTimeout(200)

      const focused = await page.evaluate(() => {
        const element = document.activeElement
        if (!(element instanceof HTMLElement)) return null
        const style = getComputedStyle(element)
        return {
          tag: element.tagName,
          text: element.textContent?.trim() ?? '',
          focusVisible: element.matches(':focus-visible'),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          boxShadow: style.boxShadow,
        }
      })

      expect(focused?.tag).toBe('A')
      expect(focused?.focusVisible).toBe(true)
      const visibleFocus =
        focused !== null &&
        ((focused.outlineStyle !== 'none' && focused.outlineWidth !== '0px') ||
          focused.boxShadow !== 'none')
      expect(visibleFocus).toBe(true)
      focusedTexts.push(focused?.text ?? '')
    }

    // There are no other focusable controls on the page, so tabbing count times
    // must reach every link (header, hero, closing CTA and footer).
    expect(focusedTexts.slice().sort()).toEqual(expectedTexts)
  },
)
