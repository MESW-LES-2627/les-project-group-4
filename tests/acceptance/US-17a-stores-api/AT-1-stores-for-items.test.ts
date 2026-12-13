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
  'AT-1 — Stores for the items: every store of a retailer that sells one of the items, with the items it has',
  { tags: ['acceptance', 'US-17a', 'AT-1'] },
  () => {
    it('returns every store of the retailers that sell the items', async () => {
      const { stores } = await (await getStores(`?itemIds=${sofa.id},${desk.id}`)).json()

      expect(stores.map((s: { name: string }) => s.name).toSorted()).toEqual([
        'Casa Moderna Braga',
        'Casa Moderna Lisboa',
        'Nordic Home Faro',
        'Nordic Home Lisboa',
        'Nordic Home Porto',
      ])
    })

    it('leaves out the stores of retailers that sell none of the items', async () => {
      const { stores } = await (await getStores(`?itemIds=${desk.id}`)).json()

      expect(stores.map((s: { name: string }) => s.name).toSorted()).toEqual(['Casa Moderna Braga', 'Casa Moderna Lisboa'])
    })

    it('lists which of the requested items each store has', async () => {
      const { stores } = await (await getStores(`?itemIds=${sofa.id},${desk.id},${lamp.id}`)).json()

      const byName = Object.fromEntries(stores.map((s: { name: string; itemIds: number[] }) => [s.name, s.itemIds]))
      expect(byName['Nordic Home Porto']).toEqual([sofa.id, lamp.id])
      expect(byName['Casa Moderna Braga']).toEqual([desk.id])
    })

    it('gives each store its name, address and city', async () => {
      const { stores } = await (await getStores(`?itemIds=${sofa.id}`)).json()

      expect(stores[0]).toMatchObject({ name: 'Nordic Home Porto', address: 'Rua 1', city: 'Porto' })
    })
  },
)
