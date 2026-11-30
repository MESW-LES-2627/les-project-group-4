import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { PRICE_INPUT_ERROR } from '@/features/catalog/model/catalogFilters'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

import { PRICE_SPAN, itemAt, queryFromUrl } from './fixtures'

// AT-6, on the rendered form: "Clear filters" removes both bounds (and the tag) from the
// fields, the summary, the request and the URL; the price combines with the other filters.

/** The catalog with a style tag; `url` is what the page read from the address bar. */
function renderCatalog(url = '/catalog') {
  render(
    <DraftLayoutsProvider>
      <CatalogBrowser
        initialQuery={queryFromUrl(url)}
        initialItems={[]}
        tagOptions={{ style: ['nordic'], room: [] }}
        priceSpan={PRICE_SPAN}
      />
    </DraftLayoutsProvider>,
  )
}

/** Shows the error on Minimum ("abc" + Enter), then types `text` there without Enter. */
async function errorThenType(user: ReturnType<typeof userEvent.setup>, text: string) {
  const min = screen.getByLabelText('Minimum price (€)')
  await user.type(min, 'abc{Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent(PRICE_INPUT_ERROR)
  await user.clear(min)
  await user.type(min, text)
}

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
      await user.click(screen.getByRole('button', { name: 'Nordic' }))

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('300')
      expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent(/From 300,00\s€/)
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?minPrice=300&style=nordic', expect.anything())
      expect(replaceState).toHaveBeenLastCalledWith(null, '', '/catalog?minPrice=300&style=nordic')
    })

    // Third review of #91: focus leaves the field on mouse DOWN. Applying right then moved the
    // error line (and everything below it) before mouse UP, so the click was lost. Nothing may
    // change while the button is held; the price applies after the click.
    it('a click on a style while the error goes away is not lost (nothing moves during the press)', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()
      const user = userEvent.setup()
      await errorThenType(user, '300')
      const nordic = screen.getByRole('button', { name: 'Nordic' })

      await user.pointer({ keys: '[MouseLeft>]', target: nordic })
      expect(screen.getByRole('alert')).toHaveTextContent(PRICE_INPUT_ERROR)
      expect(fetchMock).not.toHaveBeenCalled()

      await user.pointer({ keys: '[/MouseLeft]', target: nordic })
      expect(nordic).toHaveAttribute('aria-pressed', 'true')
      await waitFor(() =>
        expect(fetchMock).toHaveBeenLastCalledWith('/api/items?minPrice=300&style=nordic', expect.anything()),
      )
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('a click on a style while the error appears is not lost either', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()
      const user = userEvent.setup()
      await user.type(screen.getByLabelText('Minimum price (€)'), 'abc')
      const nordic = screen.getByRole('button', { name: 'Nordic' })

      await user.pointer({ keys: '[MouseLeft>]', target: nordic })
      expect(screen.queryByRole('alert')).toBeNull()

      await user.pointer({ keys: '[/MouseLeft]', target: nordic })
      expect(nordic).toHaveAttribute('aria-pressed', 'true')
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?style=nordic', expect.anything())
      await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(PRICE_INPUT_ERROR))
    })

    it('"Clear filters" pressed while the error goes away clears, and the typed 300 is not applied after', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog('/catalog?style=nordic')
      const user = userEvent.setup()
      await errorThenType(user, '300')

      // The filters' own button (US-08c: in the panel header; the empty list has its own too).
      await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)
      await new Promise((resolve) => setTimeout(resolve, 20))

      expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('')
      const nordic = screen.getByRole('button', { name: 'Nordic' })
      expect(nordic).toHaveAttribute('aria-pressed', 'false')
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items', expect.anything())
    })

    it('the category links carry a typed range that is not applied yet', async () => {
      renderCatalog('/catalog?style=nordic')

      await userEvent.setup().type(screen.getByLabelText('Minimum price (€)'), '300')

      expect(screen.getByRole('link', { name: 'Sofas' })).toHaveAttribute(
        'href',
        '/catalog?category=sofa&minPrice=300&style=nordic',
      )
    })
  },
)
