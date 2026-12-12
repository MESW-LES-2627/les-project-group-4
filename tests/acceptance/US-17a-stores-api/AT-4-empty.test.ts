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
  'AT-4 — Empty: no item ids, or items no store sells, give an empty list',
  { tags: ['acceptance', 'US-17a', 'AT-4'] },
  () => {
    it.each(['', '?itemIds=', '?itemIds=%20'])('returns no stores for %j', async (query) => {
      const response = await getStores(query)

      expect(response.status).toBe(200)
      expect(await response.json()).toEqual({ location: { label: 'Porto' }, stores: [] })
    })

    it('returns no stores for an item whose retailer has no store', async () => {
      findItems.mockImplementation(itemsWhere([{ id: 20, source: 'sample-no-shops' }]))

      expect((await (await getStores('?itemIds=20')).json()).stores).toEqual([])
    })

    it('returns no stores for an item id that does not exist', async () => {
      expect((await (await getStores('?itemIds=999')).json()).stores).toEqual([])
    })
  },
)
