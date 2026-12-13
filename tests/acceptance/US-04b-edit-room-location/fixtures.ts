import { vi } from 'vitest'

import { GET, PATCH } from '@/app/api/rooms/[id]/route'

// US-04b route tests: a small in-memory "database" behind getDb(), as in US-04 AT-3 and
// US-12b AT-1, so a test follows what the user sees: the edit is saved and the next load of
// the room (a reload of its page) has the new location. Like Prisma, a read returns only the
// selected fields, the city comes from city_id, and a field left undefined is not written.
// The update also enforces room_location_check, so a city mixed with coordinates fails.


type Row = {
  id: number
  name: string
  widthCm: number
  lengthCm: number
  cityId: number | null
  latitude: number | null
  longitude: number | null
  budgetCents: number | null
}

const db = vi.hoisted(() => ({
  rooms: [] as Row[],
  updates: 0,
  cities: [
    { id: 1, name: 'Porto', latitude: 41.1579, longitude: -8.6291 },
    { id: 2, name: 'Lisboa', latitude: 38.7223, longitude: -9.1393 },
  ],
}))

vi.mock('@/lib/db', () => ({
  getDb: () => ({
    city: {
      findUnique: async ({ where }: { where: { id: number } }) =>
        db.cities.find((city) => city.id === where.id) ?? null,
    },
    room: {
      findUnique: async ({ where, select }: { where: { id: number }; select: object }) => {
        const row = db.rooms.find((room) => room.id === where.id)
        if (!row) return null
        const view: Record<string, unknown> = {
          ...row,
          city: db.cities.find((city) => city.id === row.cityId) ?? null,
        }
        return Object.fromEntries(Object.keys(select).map((key) => [key, view[key] ?? null]))
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { id: number }
        data: Record<string, unknown>
      }) => {
        const row = db.rooms.find((room) => room.id === where.id)
        if (!row) return { count: 0 }
        const next = { ...row }
        for (const [key, value] of Object.entries(data)) {
          if (value !== undefined) Object.assign(next, { [key]: value })
        }
        const halfPair = (next.latitude === null) !== (next.longitude === null)
        if (halfPair || (next.cityId !== null && next.latitude !== null)) {
          throw new Error('violates check constraint "room_location_check"')
        }
        Object.assign(row, next)
        db.updates += 1
        return { count: 1 }
      },
    },
  }),
}))

export const porto = db.cities[0]!
export const lisboa = db.cities[1]!

/** How many updates were written, to prove a rejected edit saved nothing. */
export function updateCount() {
  return db.updates
}

/** The edit form's room fields; each test adds the location it is about. */
export const edit = { name: 'Bedroom', widthCm: 300, lengthCm: 400 }

/** Rooms 3 (no location), 4 (in Porto) and 5 (browser coordinates). */
export function seedRooms() {
  const base = { ...edit, budgetCents: null }
  db.updates = 0
  db.rooms = [
    { id: 3, ...base, cityId: null, latitude: null, longitude: null },
    { id: 4, ...base, cityId: porto.id, latitude: null, longitude: null },
    { id: 5, ...base, cityId: null, latitude: 41.158, longitude: -8.629 },
  ]
}

/** PATCH /api/rooms/[id] the way Next.js calls it. */
export function patch(id: string, body: unknown) {
  return PATCH(
    new Request(`http://localhost/api/rooms/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  )
}

/** The room as the next page load sees it (GET /api/rooms/[id]). */
export async function reload(id: string) {
  const response = await GET(new Request(`http://localhost/api/rooms/${id}`), {
    params: Promise.resolve({ id }),
  })
  return response.json()
}
