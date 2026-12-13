import { beforeEach, describe, expect, it } from 'vitest'

import { edit, patch, reload, seedRooms } from './fixtures'

beforeEach(seedRooms)

describe(
  'AT-4 — Remove: choosing no location and saving leaves the room without one',
  { tags: ['acceptance', 'US-04b', 'AT-4'] },
  () => {
    it.each([
      ['a city', '4'],
      ['coordinates', '5'],
    ])('removes %s when the three fields are null', async (_kind, id) => {
      const response = await patch(id, { ...edit, cityId: null, latitude: null, longitude: null })

      expect(response.status).toBe(200)
      expect(await reload(id)).toMatchObject({ city: null, latitude: null, longitude: null })
    })
  },
)
