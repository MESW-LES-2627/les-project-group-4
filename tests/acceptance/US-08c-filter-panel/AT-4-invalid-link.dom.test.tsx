import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PRICE_INPUT_ERROR, PRICE_RANGE_INPUT_ERROR } from '@/features/catalog/model/catalogFilters'

import { item, renderCatalogFor } from './fixtures'

// AT-4, the form half: the catalog opened from an invalid link shows its list, the link's
// price texts and the error on the field at fault. AT-4-invalid-link.test.ts checks the page's
// reading of the link.

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-4 — Invalid link: the catalog is shown with the error on the field at fault',
  { tags: ['acceptance', 'US-08c', 'AT-4'] },
  () => {
    it('/catalog?minPrice=600&maxPrice=300: list shown, texts kept, error on the minimum', () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch')
      renderCatalogFor('/catalog?minPrice=600&maxPrice=300', { initialItems: [item(1, 'Oslo sofa')] })

      expect(screen.getByText('Oslo sofa')).toBeInTheDocument()
      const min = screen.getByLabelText('Minimum price (€)')
      expect(min).toHaveValue('600')
      expect(min).toHaveAttribute('aria-invalid', 'true')
      expect(min).toHaveAccessibleDescription(PRICE_RANGE_INPUT_ERROR)
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('300')
      expect(screen.getByLabelText('Maximum price (€)')).toHaveAttribute('aria-invalid', 'false')
      // Same as typing 600 / 300 (US-08b): the slider waits until the fields are fixed, and
      // the summary shows the range in effect - none, the link's range was not applied.
      for (const thumb of screen.getAllByRole('slider')) {
        expect(thumb).toHaveAttribute('data-disabled')
      }
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent('Any price')
      // The range message already names both fields: no field name before it.
      expect(screen.getByRole('alert').textContent).toBe(PRICE_RANGE_INPUT_ERROR)
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('/catalog?maxPrice=abc: error on the maximum', () => {
      renderCatalogFor('/catalog?maxPrice=abc')

      const max = screen.getByLabelText('Maximum price (€)')
      expect(max).toHaveValue('abc')
      expect(max).toHaveAccessibleDescription(PRICE_INPUT_ERROR)
      expect(screen.getByLabelText('Minimum price (€)')).toHaveAttribute('aria-invalid', 'false')
      // The error line spans both fields: it names the field at fault, so it is not read as
      // the minimum's.
      expect(screen.getByRole('alert')).toHaveTextContent(`Maximum price: ${PRICE_INPUT_ERROR}`)
    })

    it('/catalog?minPrice=-5: the error names the minimum', () => {
      renderCatalogFor('/catalog?minPrice=-5')

      expect(screen.getByLabelText('Minimum price (€)')).toHaveAccessibleDescription(PRICE_INPUT_ERROR)
      expect(screen.getByRole('alert')).toHaveTextContent(`Minimum price: ${PRICE_INPUT_ERROR}`)
    })

    it('fixing the field and pressing Enter applies the range', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalogFor('/catalog?minPrice=600&maxPrice=300')
      const user = userEvent.setup()

      const min = screen.getByLabelText('Minimum price (€)')
      await user.clear(min)
      await user.type(min, '200{Enter}')

      expect(screen.queryByText(PRICE_RANGE_INPUT_ERROR)).toBeNull()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?minPrice=200&maxPrice=300', expect.anything())
      expect(window.location.search).toBe('?minPrice=200&maxPrice=300')
    })

    it('"Clear filters" is offered and empties the invalid fields', async () => {
      vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalogFor('/catalog?maxPrice=abc')

      await userEvent.setup().click(screen.getByRole('button', { name: 'Clear filters' }))

      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('')
      expect(screen.queryByText(PRICE_INPUT_ERROR)).toBeNull()
    })
  },
)
