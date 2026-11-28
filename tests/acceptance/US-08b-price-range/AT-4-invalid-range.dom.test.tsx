import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { PRICE_INPUT_ERROR, PRICE_RANGE_INPUT_ERROR } from '@/features/catalog/model/catalogFilters'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

// AT-4 is about what happens when the user presses Apply, so it is checked on the rendered
// form (CH-05 harness). AT-4-invalid-range.test.ts keeps the parser and API checks.

/** The /catalog page body with no filter applied, inside the app's draft provider. */
function renderCatalog() {
  render(
    <DraftLayoutsProvider>
      <CatalogBrowser initialQuery={{}} initialItems={[]} tagOptions={{ style: [], room: [] }} />
    </DraftLayoutsProvider>,
  )
}

/** Types the two bounds ('' leaves a field empty) and presses Apply. */
async function applyRange(min: string, max: string) {
  const user = userEvent.setup()
  if (min !== '') await user.type(screen.getByLabelText('Minimum price (€)'), min)
  if (max !== '') await user.type(screen.getByLabelText('Maximum price (€)'), max)
  await user.click(screen.getByRole('button', { name: 'Apply' }))
}

/** Every way the form could "send a request": the API call and the URL change. */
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
  'AT-4 — Invalid range: on Apply the error is shown and no request is sent',
  { tags: ['acceptance', 'US-08b', 'AT-4'] },
  () => {
    it('a minimum above the maximum: error on the minimum field, no request, URL unchanged', async () => {
      const requests = spyOnRequests()
      renderCatalog()

      await applyRange('600', '300')

      expect(screen.getByText(PRICE_RANGE_INPUT_ERROR)).toBeInTheDocument()
      const min = screen.getByLabelText('Minimum price (€)')
      expect(min).toHaveAttribute('aria-invalid', 'true')
      expect(min).toHaveAccessibleDescription(PRICE_RANGE_INPUT_ERROR)
      expect(screen.getByLabelText('Maximum price (€)')).toHaveAttribute('aria-invalid', 'false')
      expect(requests.fetch).not.toHaveBeenCalled()
      expect(requests.url).not.toHaveBeenCalled()
    })

    it.each([
      ['abc', '', 'Minimum price (€)'],
      ['-5', '', 'Minimum price (€)'],
      ['', 'abc', 'Maximum price (€)'],
      ['', '5.555', 'Maximum price (€)'],
    ])('a bound that is not a price (min %j, max %j): error on %s, no request', async (minText, maxText, label) => {
      const requests = spyOnRequests()
      renderCatalog()

      await applyRange(minText, maxText)

      expect(screen.getByText(PRICE_INPUT_ERROR)).toBeInTheDocument()
      expect(screen.getByLabelText(label)).toHaveAccessibleDescription(PRICE_INPUT_ERROR)
      expect(requests.fetch).not.toHaveBeenCalled()
      expect(requests.url).not.toHaveBeenCalled()
    })

    // Control: the same spies DO see a request when the range is valid.
    it('a valid range is sent: one request with both bounds, URL updated', async () => {
      const requests = spyOnRequests()
      renderCatalog()

      await applyRange('300', '600')

      expect(screen.queryByText(PRICE_RANGE_INPUT_ERROR)).not.toBeInTheDocument()
      expect(requests.fetch).toHaveBeenCalledTimes(1)
      expect(requests.fetch.mock.calls[0]![0]).toBe('/api/items?minPrice=300&maxPrice=600')
      expect(requests.url).toHaveBeenCalledWith(null, '', '/catalog?minPrice=300&maxPrice=600')
    })
  },
)
