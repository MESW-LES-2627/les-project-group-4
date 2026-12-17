import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderRoomDetails, roomWithoutLocation, storesPanel, stubStoresApi, waitPastDebounce } from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-3 — No location: a room without a location asks for one first',
  { tags: ['acceptance', 'US-17b', 'AT-3'] },
  () => {
    it('asks to set a location and sends no request', async () => {
      const fetchMock = stubStoresApi()
      renderRoomDetails(roomWithoutLocation)

      expect(
        within(storesPanel()).getByText('Set a location for this room to see nearby stores.'),
      ).toBeInTheDocument()
      await waitPastDebounce()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('opens the Edit room dialog, where the location is set, from "Set location"', async () => {
      stubStoresApi()
      const user = userEvent.setup()
      renderRoomDetails(roomWithoutLocation)

      await user.click(within(storesPanel()).getByRole('button', { name: 'Set location' }))

      const dialog = await screen.findByRole('dialog', { name: 'Edit room' })
      expect(within(dialog).getByLabelText('Location (optional)')).toBeInTheDocument()
    })

    it('asks for a location when the API answers that the room has none', async () => {
      stubStoresApi({ location: null, stores: [] })
      renderRoomDetails()

      expect(
        await within(storesPanel()).findByText('Set a location for this room to see nearby stores.'),
      ).toBeInTheDocument()
    })
  },
)
