import { beforeEach, describe, expect, it, vi } from 'vitest'

import { GET, PATCH } from '@/app/api/rooms/[id]/route'
import { MAX_INT } from '@/lib/validation'

// A small in-memory "database" behind getDb(), as in US-04 AT-3, so the test follows what the
// user sees: the budget is saved, and the next load of the room (a reload of its page) has it.
// Like Prisma, a read returns only the selected fields (ROOM_SELECT), and a field the update
// leaves undefined is not written.
type Row = {
  id: number
  name: string
  widthCm: number
  lengthCm: number
  budgetCents: number | null
}
const rows = vi.hoisted(() => ({ rooms: [] as Row[] }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({
    room: {
      findUnique: async ({ where, select }: { where: { id: number }; select: object }) => {
        const row: Record<string, unknown> | undefined = rows.rooms.find(
          (room) => room.id === where.id,
        )
        if (!row) return null
        return Object.fromEntries(Object.keys(select).map((key) => [key, row[key] ?? null]))
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { id: number }
        data: Record<string, unknown>
      }) => {
        const row = rows.rooms.find((room) => room.id === where.id)
        if (row) {
          for (const [key, value] of Object.entries(data)) {
            if (value !== undefined) Object.assign(row, { [key]: value })
          }
        }
        return { count: row ? 1 : 0 }
      },
    },
  }),
}))

const edit = { name: 'Living room', widthCm: 400, lengthCm: 300 }

function patch(id: string, body: unknown) {
  return PATCH(
    new Request(`http://localhost/api/rooms/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  )
}

async function reload(id: string) {
  const response = await GET(new Request(`http://localhost/api/rooms/${id}`), {
    params: Promise.resolve({ id }),
  })
  return response.json()
}

beforeEach(() => {
  rows.rooms = [
    { id: 3, ...edit, budgetCents: null },
    { id: 4, name: 'Office', widthCm: 250, lengthCm: 250, budgetCents: 30000 },
  ]
})

describe(
  'AT-1 — Set budget: a budget entered for a room is kept with the room',
  { tags: ['acceptance', 'US-12b', 'AT-1'] },
  () => {
    it('saves the budget; the reloaded room has it and other rooms keep theirs', async () => {
      const response = await patch('3', { ...edit, budgetCents: 60000 })

      expect(response.status).toBe(200)
      expect(await response.json()).toMatchObject({ id: 3, budgetCents: 60000 })
      expect(await reload('3')).toMatchObject({ budgetCents: 60000 })
      expect(await reload('4')).toMatchObject({ budgetCents: 30000 })
    })

    it('null removes the budget', async () => {
      await patch('4', { name: 'Office', widthCm: 250, lengthCm: 250, budgetCents: null })

      expect(await reload('4')).toMatchObject({ budgetCents: null })
    })

    it('a body without budgetCents keeps the stored budget', async () => {
      const response = await patch('4', { name: 'Study', widthCm: 250, lengthCm: 250 })

      expect(response.status).toBe(200)
      expect(await reload('4')).toMatchObject({ name: 'Study', budgetCents: 30000 })
    })

    it('accepts the largest budget, MAX_INT cents', async () => {
      expect((await patch('3', { ...edit, budgetCents: MAX_INT })).status).toBe(200)
      expect(await reload('3')).toMatchObject({ budgetCents: MAX_INT })
    })

    it.each([
      [0, 'must be greater than 0'],
      [-100, 'must be greater than 0'],
      [12.5, 'must be a whole number of cents'],
      [MAX_INT + 1, 'is too large'],
      ['600', 'must be a whole number of cents'],
    ])('rejects budgetCents %j with 400 and changes nothing', async (budgetCents, message) => {
      const response = await patch('4', { name: 'Study', widthCm: 250, lengthCm: 250, budgetCents })

      expect(response.status).toBe(400)
      expect((await response.json()).errors).toMatchObject({ budgetCents: message })
      expect(await reload('4')).toMatchObject({ name: 'Office', budgetCents: 30000 })
    })
  },
)
