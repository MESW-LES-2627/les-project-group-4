import { beforeEach, describe, expect, it } from 'vitest'

import { edit, patch, porto, reload, seedRooms } from './fixtures'

beforeEach(seedRooms)

describe(
  'AT-5 — Keep: an edit without location fields keeps the stored location',
  { tags: ['acceptance', 'US-04b', 'AT-5'] },
  () => {
    it('keeps the city of a renamed room', async () => {
      const response = await patch('4', { ...edit, name: 'Guest room' })

      expect(response.status).toBe(200)
      expect(await reload('4')).toMatchObject({ name: 'Guest room', city: porto })
    })

    it('keeps the coordinates of a resized room', async () => {
      await patch('5', { ...edit, widthCm: 280 })

      expect(await reload('5')).toMatchObject({ widthCm: 280, latitude: 41.158, longitude: -8.629 })
    })
  },
)
