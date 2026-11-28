import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

import { PRICE_SPAN, itemAt, queryFromUrl } from './fixtures'

// AT-6, on the rendered form: "Clear filters" removes both bounds (and the tag) from the
// fields, the summary, the request and the URL.

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-6 — Combined and clear: Clear filters removes both bounds from the form, the request and the URL',
  { tags: ['acceptance', 'US-08b', 'AT-6'] },
  () => {
    it('empties both fields and sends a request without price (or tag) filters', async () => {
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockImplementation(async () => Response.json([itemAt(1, 2900)]))
      const replaceState = vi.spyOn(window.history, 'replaceState')
      render(
        <DraftLayoutsProvider>
          <CatalogBrowser
            initialQuery={queryFromUrl('/catalog?minPrice=300&maxPrice=600&style=nordic')}
            initialItems={[itemAt(2, 45000)]}
            tagOptions={{ style: ['nordic'], room: [] }}
            priceSpan={PRICE_SPAN}
          />
        </DraftLayoutsProvider>,
      )

      await userEvent.setup().click(screen.getByRole('button', { name: 'Clear filters' }))

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('')
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent('Any price')
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock.mock.calls[0]![0]).toBe('/api/items')
      expect(replaceState).toHaveBeenLastCalledWith(null, '', '/catalog')
    })

    it('a typed minimum is applied, not dropped, when a style is ticked next', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      const replaceState = vi.spyOn(window.history, 'replaceState')
      render(
        <DraftLayoutsProvider>
          <CatalogBrowser
            initialQuery={{}}
            initialItems={[]}
            tagOptions={{ style: ['nordic'], room: [] }}
            priceSpan={PRICE_SPAN}
          />
        </DraftLayoutsProvider>,
      )
      const user = userEvent.setup()

      // No Enter: the click on the style takes the focus away from the price filter first.
      await user.type(screen.getByLabelText('Minimum price (€)'), '300')
      await user.click(screen.getByRole('checkbox', { name: 'Nordic' }))

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('300')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/From 300,00\s€/)
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?minPrice=300&style=nordic', expect.anything())
      expect(replaceState).toHaveBeenLastCalledWith(null, '', '/catalog?minPrice=300&style=nordic')
    })
  },
)
