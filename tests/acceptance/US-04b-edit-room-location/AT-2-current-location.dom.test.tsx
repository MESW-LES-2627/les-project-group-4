import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { resetBrowserStubs, setSecureContext, stubGeolocation } from '../US-15-set-my-location/fixtures'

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
  resetBrowserStubs()
  vi.restoreAllMocks()
  router.refresh.mockReset()
})

/** A browser position with the given coordinates. */
function position(latitude: number, longitude: number): GeolocationPosition {
  return { coords: { latitude, longitude, accuracy: 20 } } as GeolocationPosition
}

describe(
  'AT-2 — Current location: "Use my location" in the edit dialog saves the browser coordinates',
  { tags: ['acceptance', 'US-04b', 'AT-2'] },
  () => {
    it('sends the coordinates and no city, after the browser answered', async () => {
      setSecureContext(true)
      stubGeolocation((success) => success(position(41.15794, -8.62912)))
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails({ ...room, city: porto })

      await openEditForm(user)
      await user.click(screen.getByRole('button', { name: 'Use my location' }))
      expect(locationField()).toHaveValue('current')
      await save(user)

      // The server rounds them, like on create (see AT-2-current-location.test.ts).
      expect(sentBody(fetchMock)).toMatchObject({
        cityId: null,
        latitude: 41.15794,
        longitude: -8.62912,
      })
    })

    it('does not save while the browser is still looking up the position', async () => {
      setSecureContext(true)
      stubGeolocation(() => {})
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails()

      await openEditForm(user)
      await user.click(screen.getByRole('button', { name: 'Use my location' }))

      expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
      expect(fetchMock).not.toHaveBeenCalled()
    })
  },
)
