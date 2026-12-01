import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderCatalogFor } from './fixtures'

// AT-3 on the rendered panel: "Clear filters" sits in the panel header (next to the
// "Filters" heading) and removes every filter, whichever one is set: the category, either
// price bound, a style or room chip, and an invalid range from a link (US-08c AT-4).
// The list's own "Clear filters" link in its empty state is US-08's and stays outside the panel.

afterEach(() => {
  vi.restoreAllMocks()
})

const ALL_FILTERS = '/catalog?category=sofa&minPrice=300&maxPrice=600&style=nordic&room=bedroom'

function panel() {
  return screen.getByRole('complementary', { name: 'Filters' })
}

/** The panel's header: the element holding the "Filters" heading. */
function panelHeader() {
  return within(panel()).getByRole('heading', { name: 'Filters' }).parentElement as HTMLElement
}

/** The catalog starts at `url`; the address bar shows it too, as after a real page load. */
function openCatalog(url: string) {
  window.history.replaceState(null, '', url)
  renderCatalogFor(url)
}

/** Every filter is off: chips, price fields and summary, category "All". */
function expectNoFilter() {
  for (const name of ['Modern', 'Nordic', 'Bedroom', 'Living room']) {
    expect(screen.getByRole('button', { name, pressed: false })).toBeInTheDocument()
  }
  expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('')
  expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('')
  expect(screen.getByLabelText('Minimum price (€)')).toHaveAttribute('aria-invalid', 'false')
  expect(screen.getByLabelText('Maximum price (€)')).toHaveAttribute('aria-invalid', 'false')
  expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent('Any price')
  expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page')
}

describe(
  'AT-3 — Clear: "Clear filters" in the panel header removes every filter',
  { tags: ['acceptance', 'US-08c', 'AT-3'] },
  () => {
    it('is not offered when no filter is set', () => {
      openCatalog('/catalog')

      expect(within(panel()).queryByRole('button', { name: 'Clear filters' })).toBeNull()
    })

    it.each([
      ['a category', '/catalog?category=sofa'],
      ['a minimum price', '/catalog?minPrice=300'],
      ['a maximum price', '/catalog?maxPrice=600'],
      ['a style chip', '/catalog?style=nordic'],
      ['a room chip', '/catalog?room=bedroom'],
      ['an invalid price range from a link', '/catalog?minPrice=600&maxPrice=300'],
    ])('with only %s set: offered in the header, and pressing it removes it', async (_filter, url) => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      openCatalog(url)

      // The only "Clear filters" in the panel, and it is in the header.
      const [clear, ...others] = within(panel()).getAllByRole('button', { name: 'Clear filters' })
      expect(others).toEqual([])
      expect(panelHeader()).toContainElement(clear!)

      await userEvent.setup().click(clear!)

      expectNoFilter()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items', expect.anything())
      expect(window.location.pathname + window.location.search).toBe('/catalog')
      expect(within(panel()).queryByRole('button', { name: 'Clear filters' })).toBeNull()
    })

    it('with every filter set: one press removes them all; reloads all items; URL /catalog', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      openCatalog(ALL_FILTERS)
      expect(screen.getByRole('button', { name: 'Nordic', pressed: true })).toBeInTheDocument()

      await userEvent.setup().click(within(panelHeader()).getByRole('button', { name: 'Clear filters' }))

      expectNoFilter()
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items', expect.anything())
      expect(window.location.pathname + window.location.search).toBe('/catalog')
    })
  },
)
