import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderLanding } from './fixtures'

const CAPABILITIES = [
  'True-scale 2D plan',
  'Drag and rotate with feedback',
  'Running total and budget',
  'Saved layouts',
  'Nearby sample stores',
  'Sentence-based catalog filters',
]

describe(
  'AT-2 — Product overview: the landing page describes the six capabilities and sample data',
  { tags: ['acceptance', 'CH-10', 'AT-2'] },
  () => {
    it('lists the six core capabilities and labels catalog and store data as sample data', () => {
      renderLanding()

      const features = screen.getByRole('region', {
        name: 'Everything you need to plan a room',
      })

      for (const capability of CAPABILITIES) {
        expect(
          within(features).getByRole('heading', { level: 3, name: capability }),
        ).toBeInTheDocument()
      }

      expect(features).toHaveTextContent(/overlap|out-of-bounds/i)
      expect(features).toHaveTextContent(/sentence/i)
      expect(within(features).getAllByText('Sample data').length).toBeGreaterThanOrEqual(2)
      expect(
        within(features).getByText('Catalog items, prices and nearby stores are sample data.'),
      ).toBeInTheDocument()
    })
  },
)
