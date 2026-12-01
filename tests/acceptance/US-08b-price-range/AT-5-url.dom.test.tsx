import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

import { PRICE_SPAN, queryFromUrl } from './fixtures'

// AT-5, the form half: the query the page reads from the URL fills the price filter.
// AT-5-url.test.ts checks the other half (URL -> query -> list, and applying writes the URL).

function renderCatalogFor(url: string) {
  render(
    <DraftLayoutsProvider>
      <CatalogBrowser
        initialQuery={queryFromUrl(url)}
        initialItems={[]}
        tagOptions={{ style: [], room: [] }}
        priceSpan={PRICE_SPAN}
      />
    </DraftLayoutsProvider>,
  )
}

describe(
  'AT-5 — URL: the range from /catalog?minPrice=300&maxPrice=600 fills the price filter',
  { tags: ['acceptance', 'US-08b', 'AT-5'] },
  () => {
    it('fills the minimum and maximum fields, the thumbs and the summary', () => {
      renderCatalogFor('/catalog?minPrice=300&maxPrice=600')

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('300')
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('600')
      expect(screen.getByRole('slider', { name: 'Minimum price' })).toHaveAttribute('aria-valuenow', '300')
      expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveAttribute('aria-valuenow', '600')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/300,00\s€ – 600,00\s€/)
    })

    it('leaves the missing bound empty, with its thumb at the end of the span', () => {
      renderCatalogFor('/catalog?minPrice=300')

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('300')
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('')
      expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveAttribute('aria-valuenow', '1000')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/From 300,00\s€/)
    })
  },
)
