import { beforeEach, describe, expect, it } from 'vitest'

import { edit, patch, reload, seedRooms } from './fixtures'

beforeEach(seedRooms)

describe(
  'AT-2 — Current location: the browser coordinates are saved, rounded like on create',
  { tags: ['acceptance', 'US-04b', 'AT-2'] },
  () => {
    it('stores the coordinates to 3 decimals, as POST /api/rooms does (US-15)', async () => {
      const response = await patch('3', { ...edit, latitude: 41.15794, longitude: -8.62912 })

      expect(response.status).toBe(200)
      expect(await reload('3')).toMatchObject({ city: null, latitude: 41.158, longitude: -8.629 })
    })
  },
)
