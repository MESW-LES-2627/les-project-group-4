import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  openEditForm,
  porto,
  renderRoomDetails,
  retype,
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
  'AT-5 — Keep: an edit that leaves the location alone does not send it',
  { tags: ['acceptance', 'US-04b', 'AT-5'] },
  () => {
    it.each([
      ['a city', { ...room, city: porto }],
      ['coordinates', { ...room, latitude: 41.158, longitude: -8.629 }],
      ['no location', room],
    ])('renaming a room with %s sends no location field', async (_kind, current) => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails(current)

      await openEditForm(user)
      await retype(user, /room name/i, 'Guest room')
      await save(user)

      const body = sentBody(fetchMock)
      expect(body.name).toBe('Guest room')
      expect(body).not.toHaveProperty('cityId')
      expect(body).not.toHaveProperty('latitude')
      expect(body).not.toHaveProperty('longitude')
    })
  },
)
