import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import {
  PRICE_INPUT_ERROR,
  PRICE_RANGE_INPUT_ERROR,
  type PriceSpan,
} from '@/features/catalog/model/catalogFilters'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

import { PRICE_SPAN } from './fixtures'

// AT-4 is about what happens when the user submits the range (Enter in a field, or leaving a
// field), so it is checked on the rendered form (CH-05 harness). AT-4-invalid-range.test.ts
// keeps the parser and API checks.

/** The /catalog page body with no filter applied, inside the app's draft provider. */
function renderCatalog(priceSpan: PriceSpan | null = null) {
  render(
    <DraftLayoutsProvider>
      <CatalogBrowser
        initialQuery={{}}
        initialItems={[]}
        tagOptions={{ style: [], room: [] }}
        priceSpan={priceSpan}
      />
    </DraftLayoutsProvider>,
  )
}

/** Types the two bounds ('' leaves a field empty) and presses Enter in the last one typed. */
async function applyRange(min: string, max: string) {
  const user = userEvent.setup()
  if (min !== '') await user.type(screen.getByLabelText('Minimum price (€)'), min)
  if (max !== '') await user.type(screen.getByLabelText('Maximum price (€)'), max)
  await user.keyboard('{Enter}')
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
  'AT-4 — Invalid range: on submit (Enter) the error is shown and no request is sent',
  { tags: ['acceptance', 'US-08b', 'AT-4'] },
  () => {
    it('a minimum above the maximum: error on the minimum field, no request, URL unchanged', async () => {
      const requests = spyOnRequests()
      renderCatalog()

      await applyRange('600', '300')

      // role="alert": read out by screen readers when it appears (third review of #91).
      expect(screen.getByRole('alert')).toHaveTextContent(PRICE_RANGE_INPUT_ERROR)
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
      // US-08c: the error line spans both fields, so it names the one at fault.
      const field = label.replace(' (€)', '')
      expect(screen.getByRole('alert')).toHaveTextContent(`${field}: ${PRICE_INPUT_ERROR}`)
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

    it('leaving a field with an invalid range also shows the error and sends nothing', async () => {
      const requests = spyOnRequests()
      renderCatalog()
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Minimum price (€)'), '600')
      await user.type(screen.getByLabelText('Maximum price (€)'), '300')
      await user.tab()

      expect(screen.getByText(PRICE_RANGE_INPUT_ERROR)).toBeInTheDocument()
      expect(requests.fetch).not.toHaveBeenCalled()
      expect(requests.url).not.toHaveBeenCalled()
    })

    // Review of file 17: a thumb moved while the fields hold 600 / 300 made Radix swap the
    // thumbs and send /api/items?minPrice=300&maxPrice=601, a range nobody chose.
    it('while the minimum is above the maximum, the slider is disabled and sends nothing', async () => {
      const requests = spyOnRequests()
      renderCatalog(PRICE_SPAN)

      await applyRange('600', '300')
      const minThumb = screen.getByRole('slider', { name: 'Minimum price' })
      fireEvent.keyDown(minThumb, { key: 'ArrowRight' })

      for (const thumb of screen.getAllByRole('slider')) {
        expect(thumb).toHaveAttribute('data-disabled')
      }
      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('600')
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('300')
      expect(requests.fetch).not.toHaveBeenCalled()
    })

    // Third review of #91: the summary and the thumbs keep showing the range in effect until
    // the fields are fixed, instead of an upside-down "300,00 € – 100,00 €".
    it('while the range is invalid, the summary and the thumbs show the range in effect', async () => {
      spyOnRequests()
      render(
        <DraftLayoutsProvider>
          <CatalogBrowser
            initialQuery={{ minPriceCents: 10000, maxPriceCents: 60000 }}
            initialItems={[]}
            tagOptions={{ style: [], room: [] }}
            priceSpan={PRICE_SPAN}
          />
        </DraftLayoutsProvider>,
      )
      const user = userEvent.setup()
      const min = screen.getByLabelText('Minimum price (€)')
      const max = screen.getByLabelText('Maximum price (€)')

      await user.clear(min)
      await user.type(min, '300')
      await user.clear(max)
      await user.type(max, '100{Enter}')

      expect(screen.getByRole('alert')).toHaveTextContent(PRICE_RANGE_INPUT_ERROR)
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/100,00\s€ – 600,00\s€/)
      expect(screen.getByRole('slider', { name: 'Minimum price' })).toHaveAttribute('aria-valuenow', '100')
      expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveAttribute('aria-valuenow', '600')

      await user.clear(max)
      await user.type(max, '400')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/300,00\s€ – 400,00\s€/)
    })
  },
)
