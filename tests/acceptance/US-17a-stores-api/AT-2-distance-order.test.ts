import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  desk,
  getStores,
  itemsWhere,
  lamp,
  lisboa,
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

const names = (stores: { name: string }[]) => stores.map((s) => s.name)

describe(
  'AT-2 — Distance order: each store has its distance in km from the room and the nearest comes first',
  { tags: ['acceptance', 'US-17a', 'AT-2'] },
  () => {
    it('sorts nearest first from a room in Porto', async () => {
      const { location, stores } = await (await getStores(`?itemIds=${sofa.id},${desk.id}`)).json()

      expect(location).toEqual({ label: 'Porto' })
      expect(names(stores)).toEqual([
        'Nordic Home Porto',
        'Casa Moderna Braga',
        'Casa Moderna Lisboa',
        'Nordic Home Lisboa',
        'Nordic Home Faro',
      ])
    })

    it('changes the order when the room is in another city', async () => {
      findRoom.mockResolvedValue(room({ city: lisboa }))

      const { stores } = await (await getStores(`?itemIds=${sofa.id}`)).json()

      expect(names(stores)).toEqual(['Nordic Home Lisboa', 'Nordic Home Faro', 'Nordic Home Porto'])
    })

    it("uses the browser's coordinates when the room has no city", async () => {
      // Near Faro.
      findRoom.mockResolvedValue(room({ latitude: 37.02, longitude: -7.93 }))

      const response = await getStores(`?itemIds=${sofa.id}`)
      const { location, stores } = await response.json()

      expect(location).toEqual({ label: 'Current location' })
      expect(names(stores)[0]).toBe('Nordic Home Faro')
    })

    it('gives the distance in km, rounded to 0.1, growing down the list', async () => {
      const { stores } = await (await getStores(`?itemIds=${sofa.id}`)).json()
      const distances = stores.map((s: { distanceKm: number }) => s.distanceKm)

      expect(distances).toEqual(distances.toSorted((a: number, b: number) => a - b))
      expect(distances[0]).toBeLessThan(2)
      // Porto to Lisboa is about 274 km in a straight line.
      expect(distances[1]).toBeGreaterThan(260)
      expect(distances[1]).toBeLessThan(290)
      for (const d of distances) expect(Math.round(d * 10)).toBeCloseTo(d * 10, 6)
    })
  },
)
