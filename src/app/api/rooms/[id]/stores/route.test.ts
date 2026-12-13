import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ValidationErrorBody } from '@/lib/http'

import { GET } from './route'

const { findRoom, findItems, findStores } = vi.hoisted(() => ({
  findRoom: vi.fn(),
  findItems: vi.fn(),
  findStores: vi.fn(),
}))

// Replace the real Prisma client with a fake: no database is needed.
vi.mock('@/lib/db', () => ({
  getDb: () => ({
    room: { findUnique: findRoom },
    item: { findMany: findItems },
    store: { findMany: findStores },
  }),
}))

const porto = { id: 1, name: 'Porto', latitude: 41.1579, longitude: -8.6291 }
const roomIn = (city: typeof porto | null) => ({
  id: 3,
  name: 'Living room',
  widthCm: 400,
  lengthCm: 300,
  city,
  latitude: null,
  longitude: null,
  budgetCents: null,
})

const nordicPorto = {
  id: 1,
  name: 'Nordic Home Porto',
  source: 'sample-nordic-home',
  address: 'Rua das Amostras 12',
  city: { name: 'Porto' },
  latitude: 41.1621,
  longitude: -8.6219,
}

function get(query = '?itemIds=4', id = '3') {
  return GET(new Request(`http://localhost/api/rooms/${id}/stores${query}`), {
    params: Promise.resolve({ id }),
  })
}

beforeEach(() => {
  for (const mock of [findRoom, findItems, findStores]) mock.mockReset()
  vi.restoreAllMocks()
  findRoom.mockResolvedValue(roomIn(porto))
  findItems.mockResolvedValue([{ id: 4, source: 'sample-nordic-home' }])
  findStores.mockResolvedValue([nordicPorto])
})

describe('GET /api/rooms/[id]/stores', () => {
  it('returns the location label and the stores for the items', async () => {
    const response = await get()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      location: { label: 'Porto' },
      stores: [
        { id: 1, name: 'Nordic Home Porto', address: 'Rua das Amostras 12', city: 'Porto', distanceKm: 0.8, itemIds: [4] },
      ],
    })
  })

  it('looks up the items, then only the stores of their retailers', async () => {
    await get('?itemIds=4,9')

    expect(findItems.mock.calls[0][0].where).toEqual({ id: { in: [4, 9] } })
    expect(findStores.mock.calls[0][0].where).toEqual({ source: { in: ['sample-nordic-home'] } })
  })

  it('drops repeated item ids', async () => {
    await get('?itemIds=4,4,4')

    expect(findItems.mock.calls[0][0].where).toEqual({ id: { in: [4] } })
  })

  it('does not query items or stores when the room has no location', async () => {
    findRoom.mockResolvedValue(roomIn(null))

    const response = await get()

    expect(await response.json()).toEqual({ location: null, stores: [] })
    expect(findItems).not.toHaveBeenCalled()
    expect(findStores).not.toHaveBeenCalled()
  })

  it('does not query the database for an empty item list', async () => {
    const response = await get('')

    expect(await response.json()).toEqual({ location: { label: 'Porto' }, stores: [] })
    expect(findItems).not.toHaveBeenCalled()
    expect(findStores).not.toHaveBeenCalled()
  })

  it.each([
    ['?itemIds=4,abc', 'must be a comma-separated list of item ids'],
    ['?itemIds=0', 'must be a comma-separated list of item ids'],
    ['?itemIds=4,,5', 'must be a comma-separated list of item ids'],
    ['?itemIds=99999999999', 'is too large'],
    ['?itemIds=1&itemIds=2', 'must be given once, as a comma-separated list'],
  ])('rejects %s with 400', async (query, message) => {
    const response = await get(query)

    expect(response.status).toBe(400)
    expect((await response.json()) as ValidationErrorBody).toEqual({ errors: { itemIds: message } })
  })

  it('rejects more than 100 item ids', async () => {
    const ids = Array.from({ length: 101 }, (_, i) => i + 1).join(',')

    const response = await get(`?itemIds=${ids}`)

    expect(response.status).toBe(400)
  })

  it('rejects a malformed room id with 400', async () => {
    const response = await get('?itemIds=4', 'abc')

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ errors: { id: 'must be a positive whole number' } })
    expect(findRoom).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown room', async () => {
    findRoom.mockResolvedValue(null)

    const response = await get()

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({ message: 'Room not found.' })
  })

  it('returns 500 with a generic message when the database fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    findStores.mockRejectedValue(new Error('connection lost'))

    const response = await get()

    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({ message: 'Could not load the nearby stores. Please try again later.' })
  })
})
