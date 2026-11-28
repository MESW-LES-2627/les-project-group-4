import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

import { PRICE_SPAN, queryFromUrl } from './fixtures'

// AT-3 with the slider: a thumb moved to its end of the span means "no bound", so the range
// becomes one-sided. The slider is driven with the keyboard (Radix: Home / End / arrows).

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

function spyOnRequests() {
  return {
    fetch: vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([])),
    url: vi.spyOn(window.history, 'replaceState'),
  }
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-3 — One-sided: a thumb at the end of the slider leaves that side unbounded',
  { tags: ['acceptance', 'US-08b', 'AT-3'] },
  () => {
    it('maximum thumb to the end: only the minimum is applied', async () => {
      const requests = spyOnRequests()
      renderCatalogFor('/catalog?minPrice=300&maxPrice=600')
      const user = userEvent.setup()

      screen.getByRole('slider', { name: 'Maximum price' }).focus()
      await user.keyboard('{End}')

      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/From 300,00\s€/)
      expect(requests.fetch).toHaveBeenLastCalledWith('/api/items?minPrice=300', expect.anything())
      expect(requests.url).toHaveBeenLastCalledWith(null, '', '/catalog?minPrice=300')
    })

    it('minimum thumb moved with the arrows: the field follows and the range is applied', async () => {
      const requests = spyOnRequests()
      renderCatalogFor('/catalog?minPrice=300&maxPrice=600')
      const user = userEvent.setup()

      screen.getByRole('slider', { name: 'Minimum price' }).focus()
      await user.keyboard('{ArrowRight}{ArrowRight}')

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('302')
      expect(requests.url).toHaveBeenLastCalledWith(null, '', '/catalog?minPrice=302&maxPrice=600')
    })

    it('minimum thumb to the start: back to "Up to" the maximum', async () => {
      const requests = spyOnRequests()
      renderCatalogFor('/catalog?minPrice=300&maxPrice=600')
      const user = userEvent.setup()

      screen.getByRole('slider', { name: 'Minimum price' }).focus()
      await user.keyboard('{Home}')

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/Up to 600,00\s€/)
      expect(requests.url).toHaveBeenLastCalledWith(null, '', '/catalog?maxPrice=600')
    })

    it('moving one thumb keeps a typed bound that lies outside the span', async () => {
      const requests = spyOnRequests()
      // The dearest item is 499 €; the URL asks for up to 600 €.
      render(
        <DraftLayoutsProvider>
          <CatalogBrowser
            initialQuery={queryFromUrl('/catalog?minPrice=300&maxPrice=600')}
            initialItems={[]}
            tagOptions={{ style: [], room: [] }}
            priceSpan={{ minEuros: 29, maxEuros: 499 }}
          />
        </DraftLayoutsProvider>,
      )
      const user = userEvent.setup()

      screen.getByRole('slider', { name: 'Minimum price' }).focus()
      await user.keyboard('{ArrowRight}')

      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('600')
      expect(requests.url).toHaveBeenLastCalledWith(null, '', '/catalog?minPrice=301&maxPrice=600')
    })
  },
)
