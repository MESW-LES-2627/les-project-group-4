import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  desk,
  getStores,
  itemsWhere,
  lamp,
  modernaBraga,
  modernaLisboa,
  nordicFaro,
  nordicLisboa,
  nordicPorto,
  porto,
  room,
  sofa,
  storesWhere,
} from './fixtures'

const { findRoom, findItems, findStores } = vi.hoisted(() => ({
  findRoom: vi.fn(),
  findItems: vi.fn(),
  findStores: vi.fn(),
}))

vi.mock('@/lib/db', () => ({
  getDb: () => ({
    room: { findUnique: findRoom },
    item: { findMany: findItems },
    store: { findMany: findStores },
  }),
}))

const allStores = [nordicPorto, nordicLisboa, nordicFaro, modernaBraga, modernaLisboa]

beforeEach(() => {
  for (const mock of [findRoom, findItems, findStores]) mock.mockReset()
  vi.restoreAllMocks()
  findRoom.mockResolvedValue(room({ city: porto }))
  findItems.mockImplementation(itemsWhere([sofa, desk, lamp]))
  findStores.mockImplementation(storesWhere(allStores))
})

describe(
  'AT-3 — No location: the response says there is no location and lists no stores, without an error',
  { tags: ['acceptance', 'US-17a', 'AT-3'] },
  () => {
    it('returns 200 with location null and no stores', async () => {
      findRoom.mockResolvedValue(room({}))

      const response = await getStores(`?itemIds=${sofa.id}`)

      expect(response.status).toBe(200)
      expect(await response.json()).toEqual({ location: null, stores: [] })
    })

    it('treats half a coordinate pair as no location', async () => {
      findRoom.mockResolvedValue(room({ latitude: 41.15, longitude: null }))

      expect(await (await getStores(`?itemIds=${sofa.id}`)).json()).toEqual({ location: null, stores: [] })
    })
  },
)
