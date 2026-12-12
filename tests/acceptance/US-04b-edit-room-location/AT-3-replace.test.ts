import { beforeEach, describe, expect, it } from 'vitest'

import { edit, lisboa, patch, porto, reload, seedRooms } from './fixtures'

beforeEach(seedRooms)

describe(
  'AT-3 — Replace: a new city or new coordinates replace the old location, never both',
  { tags: ['acceptance', 'US-04b', 'AT-3'] },
  () => {
    it('a room in Porto saved with coordinates loses the city', async () => {
      // The edit form sends the kind that was not chosen as null (toLocationUpdateRequest).
      const response = await patch('4', { ...edit, cityId: null, latitude: 38.7, longitude: -9.1 })

      expect(response.status).toBe(200)
      expect(await reload('4')).toMatchObject({ city: null, latitude: 38.7, longitude: -9.1 })
    })

    it('a room with coordinates saved with a city loses the coordinates', async () => {
      const response = await patch('5', { ...edit, cityId: lisboa.id })

      expect(response.status).toBe(200)
      expect(await reload('5')).toMatchObject({ city: lisboa, latitude: null, longitude: null })
    })

    it('a room in Porto saved with Lisboa is in Lisboa only', async () => {
      await patch('4', { ...edit, cityId: lisboa.id })

      const reloaded = await reload('4')
      expect(reloaded.city).toEqual(lisboa)
      expect(reloaded.city).not.toEqual(porto)
    })
  },
)
