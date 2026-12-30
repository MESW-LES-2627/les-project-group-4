import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderLanding } from './fixtures'

const CAPABILITIES = [
  'See every piece at true scale',
  'Nudge, rotate, and see what clashes',
  'Watch the total while you plan',
  'Keep the layouts worth comparing',
  'Check nearby stores',
  'Ask for what you need in plain words',
]

describe(
  'AT-2 — Product overview: the landing page describes the six capabilities and sample data',
  { tags: ['acceptance', 'CH-10', 'AT-2'] },
  () => {
    it('lists the six core capabilities and labels catalog and store data as sample data', () => {
      renderLanding()

      const features = screen.getByRole('region', {
        name: 'Built for rooms that are already real.',
      })

      for (const capability of CAPABILITIES) {
        expect(
          within(features).getByRole('heading', { level: 3, name: capability }),
        ).toBeInTheDocument()
      }

      expect(features).toHaveTextContent(/true-scale 2D plan/i)
      expect(features).toHaveTextContent(/drag and rotate/i)
      expect(features).toHaveTextContent(/overlaps and out-of-bounds/i)
      expect(features).toHaveTextContent(/running total/i)
      expect(features).toHaveTextContent(/save several layouts/i)
      expect(features).toHaveTextContent(/sentence-based filters/i)
      expect(features).toHaveTextContent(
        'Catalog items, prices and nearby stores are sample data.',
      )
    })

    it('shows the all-items-fit state in the illustrative preview', () => {
      renderLanding()

      const preview = screen.getByRole('img', { name: /illustrative/i })
      expect(preview).toHaveTextContent(/all items fit/i)
    })
  },
)
