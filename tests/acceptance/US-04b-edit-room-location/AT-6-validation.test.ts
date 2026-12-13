import { beforeEach, describe, expect, it } from 'vitest'

import { edit, patch, porto, reload, seedRooms, updateCount } from './fixtures'

beforeEach(seedRooms)

describe(
  'AT-6 — Validation: the create rules apply, with 400 and field errors, and nothing is saved',
  { tags: ['acceptance', 'US-04b', 'AT-6'] },
  () => {
    it.each([
      ['an unknown city', { cityId: 99 }, { cityId: 'does not exist' }],
      ['a latitude without a longitude', { latitude: 41.1 }, { longitude: 'is required with latitude' }],
      [
        'a longitude with a null latitude',
        { latitude: null, longitude: -8.6 },
        { latitude: 'is required with longitude' },
      ],
      [
        'a city and coordinates together',
        { cityId: porto.id, latitude: 41.1, longitude: -8.6 },
        { cityId: 'choose a city or your current location, not both' },
      ],
      ['a latitude out of range', { latitude: 91, longitude: 0 }, { latitude: 'must be between -90 and 90' }],
    ])('rejects %s', async (_label, location, errors) => {
      const response = await patch('4', { ...edit, name: 'Renamed', ...location })

      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ errors })
      expect(updateCount()).toBe(0)
      expect(await reload('4')).toMatchObject({ name: 'Bedroom', city: porto })
    })
  },
)
