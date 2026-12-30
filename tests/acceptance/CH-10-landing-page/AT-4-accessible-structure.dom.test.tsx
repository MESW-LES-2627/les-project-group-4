import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderLanding } from './fixtures'

describe(
  'AT-4 — Accessible structure: one labelled preview, ordered headings and focusable links',
  { tags: ['acceptance', 'CH-10', 'AT-4'] },
  () => {
    it('exposes the preview as a single labelled image', () => {
      renderLanding()

      const images = screen.getAllByRole('img')
      expect(images).toHaveLength(1)
      expect(images[0]).toHaveAccessibleName(/illustrative true-scale 2D plan/i)
    })

    it('keeps headings in h1 → h2 → h3 order', () => {
      renderLanding()

      const levels = screen
        .getAllByRole('heading')
        .map((heading) => Number(heading.tagName.slice(1)))

      expect(levels[0]).toBe(1)
      expect(levels).toContain(2)
      expect(levels).toContain(3)
      for (let index = 1; index < levels.length; index += 1) {
        expect(levels[index]).toBeLessThanOrEqual((levels[index - 1] ?? 1) + 1)
      }
    })

    it('makes every landing link focusable with a visible focus style', () => {
      renderLanding()

      const links = screen.getAllByRole('link')
      expect(links.length).toBeGreaterThanOrEqual(4)

      for (const link of links) {
        expect(link).toHaveAttribute('href')
        expect(link.tabIndex).toBeGreaterThanOrEqual(0)
        expect(link.className).toMatch(/focus-visible:/)
      }
    })
  },
)
