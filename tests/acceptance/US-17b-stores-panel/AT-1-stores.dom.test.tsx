import { waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  desk,
  findStoreRows,
  itemCountOf,
  itemsOf,
  lamp,
  renderRoomDetails,
  room,
  sofa,
  stubStoresApi,
  waitPastDebounce,
} from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-1 — Stores: the panel shows the stores that stock the placed items, with the items each has',
  { tags: ['acceptance', 'US-17b', 'AT-1'] },
  () => {
    it('asks the stores API for the items on the plan and lists each store with its items', async () => {
      const fetchMock = stubStoresApi()
      const user = userEvent.setup()
      renderRoomDetails()

      const rows = await findStoreRows()

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock.mock.calls[0]![0]).toBe('/api/rooms/3/stores?itemIds=4,7,9')
      expect(fetchMock.mock.calls[0]![1]?.method).toBe('GET')

      expect(rows).toHaveLength(3)
      expect(within(rows[0]!).getByText('Nordic Home Porto')).toBeInTheDocument()
      expect(within(rows[0]!).getByText('Rua 1, Porto')).toBeInTheDocument()
      expect(itemCountOf(rows[0]!)).toBe('Has 2 of your items')
      expect(await itemsOf(user, rows[0]!)).toEqual(['Sofa', 'Lamp'])
      expect(within(rows[1]!).getByText('Casa Moderna Braga')).toBeInTheDocument()
      expect(itemCountOf(rows[1]!)).toBe('Has 1 of your items')
      expect(await itemsOf(user, rows[1]!)).toEqual(['Desk'])
    })

    it('names an item placed twice once', async () => {
      stubStoresApi()
      const user = userEvent.setup()
      renderRoomDetails(room, [sofa, { ...sofa, id: 'sofa-2', xCm: 300 }, desk, lamp])

      const rows = await findStoreRows()

      expect(itemCountOf(rows[0]!)).toBe('Has 2 of your items')
      expect(await itemsOf(user, rows[0]!)).toEqual(['Sofa', 'Lamp'])
    })

    it('keeps the item names behind "Show items" and hides them again', async () => {
      stubStoresApi()
      const user = userEvent.setup()
      renderRoomDetails()
      const [first] = await findStoreRows()

      const toggle = within(first!).getByRole('button', { name: 'Show items' })
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
      expect(within(first!).queryByRole('button', { name: 'Sofa' })).not.toBeInTheDocument()

      await user.click(toggle)
      expect(within(first!).getByRole('button', { name: 'Hide items' })).toHaveAttribute(
        'aria-expanded',
        'true',
      )
      expect(within(first!).getByRole('button', { name: 'Sofa' })).toBeInTheDocument()

      await user.click(within(first!).getByRole('button', { name: 'Hide items' }))
      expect(within(first!).queryByRole('button', { name: 'Sofa' })).not.toBeInTheDocument()
    })

    it('asks again when an item is added, but not when an item only moves', async () => {
      const fetchMock = stubStoresApi()
      const { rerenderRoom } = renderRoomDetails(room, [sofa, desk])
      await findStoreRows()
      expect(fetchMock).toHaveBeenCalledTimes(1)

      // Dragging the sofa changes its position only: the same items, so no new request.
      rerenderRoom(room, [{ ...sofa, xCm: 120 }, desk])
      await waitPastDebounce()
      expect(fetchMock).toHaveBeenCalledTimes(1)

      rerenderRoom(room, [sofa, desk, lamp])
      await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
      // Let the answer land inside act() before the test ends.
      await waitPastDebounce()
      expect(fetchMock.mock.calls[1]![0]).toBe('/api/rooms/3/stores?itemIds=4,7,9')
    })
  },
)
