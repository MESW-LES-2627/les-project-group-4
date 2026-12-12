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
  'AT-4 — Remove: choosing "No location" in the edit dialog removes the stored one',
  { tags: ['acceptance', 'US-04b', 'AT-4'] },
  () => {
    it('sends the three location fields as null', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails({ ...room, city: porto })

      await openEditForm(user)
      await user.selectOptions(locationField(), 'No location')
      await save(user)

      expect(sentBody(fetchMock)).toMatchObject({ cityId: null, latitude: null, longitude: null })
    })
  },
)
