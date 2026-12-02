import { describe, expect, it } from 'vitest'

import { MAX_INT } from '@/lib/validation'

import { roomIdSchema, updateRoomSchema } from './schema'

describe('roomIdSchema', () => {
  it('turns a positive whole number into a number', () => {
    expect(roomIdSchema.safeParse('42')).toEqual({ success: true, data: 42 })
  })

  it.each(['', 'abc', '0', '-1', '1.5', '01', ' 1', '2147483648'])('rejects "%s"', (id) => {
    expect(roomIdSchema.safeParse(id).success).toBe(false)
  })
})

describe('updateRoomSchema budgetCents (US-12b)', () => {
  const edit = { name: 'Living room', widthCm: 400, lengthCm: 300 }

  it.each([1, 60000, MAX_INT, null])('accepts %j', (budgetCents) => {
    expect(updateRoomSchema.parse({ ...edit, budgetCents })).toEqual({ ...edit, budgetCents })
  })

  it('leaves the key out when the body has none, so the stored budget is kept', () => {
    expect(updateRoomSchema.parse(edit)).not.toHaveProperty('budgetCents')
  })

  it.each([
    [0, 'must be greater than 0'],
    [-1, 'must be greater than 0'],
    [1.5, 'must be a whole number of cents'],
    [MAX_INT + 1, 'is too large'],
    ['600', 'must be a whole number of cents'],
  ])('rejects %j: %s', (budgetCents, message) => {
    const result = updateRoomSchema.safeParse({ ...edit, budgetCents })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe(message)
  })
})
