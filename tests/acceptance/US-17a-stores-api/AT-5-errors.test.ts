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
  'AT-5 — Errors: 400 with field errors for a malformed room id or item list, 404 for an unknown room',
  { tags: ['acceptance', 'US-17a', 'AT-5'] },
  () => {
    it.each(['abc', '0', '-1', '1.5'])('rejects the room id %j with 400', async (id) => {
      const response = await getStores(`?itemIds=${sofa.id}`, id)

      expect(response.status).toBe(400)
      expect((await response.json()).errors).toHaveProperty('id')
    })

    it.each(['?itemIds=sofa', '?itemIds=4,x', '?itemIds=-4', '?itemIds=4.5', '?itemIds=1&itemIds=2'])(
      'rejects %s with 400 on itemIds',
      async (query) => {
        const response = await getStores(query)

        expect(response.status).toBe(400)
        expect((await response.json()).errors).toHaveProperty('itemIds')
      },
    )

    it('returns 404 when the room does not exist', async () => {
      findRoom.mockResolvedValue(null)

      const response = await getStores(`?itemIds=${sofa.id}`, '42')

      expect(response.status).toBe(404)
      expect(await response.json()).toEqual({ message: 'Room not found.' })
    })
  },
)
