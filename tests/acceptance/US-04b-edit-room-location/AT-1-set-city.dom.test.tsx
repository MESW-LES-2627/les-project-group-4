import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  locationField,
  openEditForm,
  porto,
  renderRoomDetails,
  room,
  router,
  save,
  sentBody,
  stubUpdateRoomApi,
} from './dom-fixtures'

afterEach(() => {
  vi.restoreAllMocks()
  router.refresh.mockReset()
})

describe(
  'AT-1 — Set a city: a room without a location gets the city picked in the edit dialog',
  { tags: ['acceptance', 'US-04b', 'AT-1'] },
  () => {
    it('starts with "No location", sends the city and the page shows it after the reload', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      const { rerenderRoom } = renderRoomDetails()

      await openEditForm(user)
      expect(locationField()).toHaveValue('')

      await user.selectOptions(locationField(), 'Porto')
      await save(user)

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(fetchMock.mock.calls[0]![0]).toBe('/api/rooms/3')
      expect(sentBody(fetchMock)).toEqual({
        name: 'Bedroom',
        widthCm: 300,
        lengthCm: 400,
        budgetCents: null,
        cityId: porto.id,
        latitude: null,
        longitude: null,
      })
      expect(router.refresh).toHaveBeenCalledTimes(1)

      // router.refresh() renders the page again with the room from the database.
      rerenderRoom({ ...room, city: porto })
      expect(screen.getByText(/· Porto$/)).toBeInTheDocument()
    })

    it('opens with the stored city selected', async () => {
      const user = userEvent.setup()
      renderRoomDetails({ ...room, city: porto })

      await openEditForm(user)

      expect(locationField()).toHaveValue(String(porto.id))
    })
  },
)
