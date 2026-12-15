import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  findStoreRows,
  renderRoomDetails,
  room,
  sofa,
  storesPanel,
  stubStoresApi,
} from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

/** The store names shown, in order. */
async function storeNames() {
  const rows = await findStoreRows()
  return rows.map((row) => within(row).getByText(/^(Nordic|Casa)/).textContent)
}

describe(
  'AT-1 — Stores: selecting a placed item shows only the stores that have it',
  { tags: ['acceptance', 'US-17b', 'AT-1'] },
  () => {
    it('narrows the list to the item clicked in a store row, without a new request', async () => {
      const fetchMock = stubStoresApi()
      const user = userEvent.setup()
      renderRoomDetails()
      const rows = await findStoreRows()

      await user.click(within(rows[1]!).getByRole('button', { name: 'Show items' }))
      await user.click(within(rows[1]!).getByRole('button', { name: 'Desk' }))

      expect(await storeNames()).toEqual(['Casa Moderna Braga'])
      expect(storesPanel()).toHaveTextContent('Stores for Desk')
      expect(within(storesPanel()).getByRole('button', { name: 'Desk' })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('follows the item selected in the Placed items list, and "Show all" lists every store again', async () => {
      stubStoresApi()
      const user = userEvent.setup()
      renderRoomDetails()
      await findStoreRows()

      const placedList = screen.getByRole('list', { name: 'Placed items' })
      await user.click(within(placedList).getByRole('button', { name: /^Lamp/ }))

      expect(await storeNames()).toEqual(['Nordic Home Porto', 'Nordic Home Lisboa'])
      expect(storesPanel()).toHaveTextContent('Stores for Lamp')

      await user.click(within(storesPanel()).getByRole('button', { name: 'Show all' }))

      expect(await storeNames()).toEqual([
        'Nordic Home Porto',
        'Casa Moderna Braga',
        'Nordic Home Lisboa',
      ])
      expect(storesPanel()).not.toHaveTextContent('Stores for')
    })

    it('says so when no store sells the selected item', async () => {
      stubStoresApi()
      const user = userEvent.setup()
      // An armchair (catalog item 2) that none of the stores in the answer has.
      renderRoomDetails(room, [sofa, { ...sofa, id: 'chair-1', catalogItemId: 2, name: 'Armchair' }])
      await findStoreRows()

      const placedList = screen.getByRole('list', { name: 'Placed items' })
      await user.click(within(placedList).getByRole('button', { name: /^Armchair/ }))

      expect(within(storesPanel()).getByText('No store sells Armchair.')).toBeInTheDocument()
      expect(within(storesPanel()).queryByRole('list', { name: 'Stores' })).not.toBeInTheDocument()
    })
  },
)
