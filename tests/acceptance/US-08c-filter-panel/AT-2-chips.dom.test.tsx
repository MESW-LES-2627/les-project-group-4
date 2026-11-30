import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { item, renderCatalogFor } from './fixtures'

// AT-2 on the rendered panel: style and room-type tags are toggle chips (buttons with
// aria-pressed). The OR/AND rules are US-08's and are checked on the API by
// US-08-filter-price-tags (AT-3 OR within a facet, AT-4 AND across facets, AT-5 with a
// category); here each chip press must send exactly those queries and show their result.

function spyOnFetch(response: unknown = []) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json(response))
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-2 — Chips: pressing a chip shows it pressed and filters the list with the US-08 rules',
  { tags: ['acceptance', 'US-08c', 'AT-2'] },
  () => {
    it('shows one chip per tag under its facet, none pressed', () => {
      renderCatalogFor('/catalog')

      expect(screen.getByRole('group', { name: 'Style' })).toHaveTextContent('ModernNordic')
      expect(screen.getByRole('group', { name: 'Room type' })).toHaveTextContent('BedroomLiving room')
      for (const name of ['Modern', 'Nordic', 'Bedroom', 'Living room']) {
        expect(screen.getByRole('button', { name, pressed: false })).toBeInTheDocument()
      }
      expect(screen.queryByRole('checkbox')).toBeNull()
    })

    it('a press turns the chip on and shows the filtered list; a second press turns it off', async () => {
      const fetchMock = spyOnFetch([item(7, 'Nordic chair')])
      renderCatalogFor('/catalog', { initialItems: [item(1, 'Oslo sofa'), item(7, 'Nordic chair')] })
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Nordic' }))
      expect(screen.getByRole('button', { name: 'Nordic', pressed: true })).toBeInTheDocument()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?style=nordic', expect.anything())
      expect(window.location.search).toBe('?style=nordic')
      expect(await screen.findByText('Nordic chair')).toBeInTheDocument()
      expect(screen.queryByText('Oslo sofa')).toBeNull()

      await user.click(screen.getByRole('button', { name: 'Nordic' }))
      expect(screen.getByRole('button', { name: 'Nordic', pressed: false })).toBeInTheDocument()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items', expect.anything())
    })

    it('works from the keyboard: Space and Enter toggle a focused chip', async () => {
      const fetchMock = spyOnFetch()
      renderCatalogFor('/catalog')
      const user = userEvent.setup()

      screen.getByRole('button', { name: 'Bedroom' }).focus()
      await user.keyboard(' ')
      expect(screen.getByRole('button', { name: 'Bedroom', pressed: true })).toBeInTheDocument()
      await user.keyboard('{Enter}')
      expect(screen.getByRole('button', { name: 'Bedroom', pressed: false })).toBeInTheDocument()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items', expect.anything())
    })

    it('OR within a facet: two style chips, or two room chips, are both sent', async () => {
      const fetchMock = spyOnFetch()
      renderCatalogFor('/catalog')
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Modern' }))
      await user.click(screen.getByRole('button', { name: 'Nordic' }))
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?style=modern&style=nordic', expect.anything())

      await user.click(screen.getByRole('button', { name: 'Modern' }))
      await user.click(screen.getByRole('button', { name: 'Nordic' }))
      await user.click(screen.getByRole('button', { name: 'Bedroom' }))
      await user.click(screen.getByRole('button', { name: 'Living room' }))
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/api/items?room=bedroom&room=living-room',
        expect.anything(),
      )
    })

    it('AND across facets, the price and the category: every pressed chip is kept with them', async () => {
      const fetchMock = spyOnFetch()
      renderCatalogFor('/catalog?category=sofa&maxPrice=600')
      const user = userEvent.setup()

      await user.click(screen.getByRole('button', { name: 'Modern' }))
      await user.click(screen.getByRole('button', { name: 'Nordic' }))
      await user.click(screen.getByRole('button', { name: 'Bedroom' }))

      expect(fetchMock).toHaveBeenLastCalledWith(
        '/api/items?category=sofa&maxPrice=600&style=modern&style=nordic&room=bedroom',
        expect.anything(),
      )
      for (const name of ['Modern', 'Nordic', 'Bedroom']) {
        expect(screen.getByRole('button', { name, pressed: true })).toBeInTheDocument()
      }
      expect(screen.getByRole('button', { name: 'Living room', pressed: false })).toBeInTheDocument()
    })

    it('a link with tags opens with their chips pressed', () => {
      renderCatalogFor('/catalog?style=nordic&room=living-room')

      expect(screen.getByRole('button', { name: 'Nordic', pressed: true })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Living room', pressed: true })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Modern', pressed: false })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Bedroom', pressed: false })).toBeInTheDocument()
    })
  },
)
