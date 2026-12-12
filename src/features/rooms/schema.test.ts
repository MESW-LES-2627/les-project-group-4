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

describe('updateRoomSchema location (US-04b)', () => {
  const edit = { name: 'Living room', widthCm: 400, lengthCm: 300 }
  const none = { cityId: null, latitude: null, longitude: null }

  it('has no location to write when the body has no location field, so it is kept', () => {
    expect(updateRoomSchema.parse(edit)).not.toHaveProperty('location')
  })

  it('replaces the location with a city, clearing the coordinates', () => {
    expect(updateRoomSchema.parse({ ...edit, cityId: 2 }).location).toEqual({ ...none, cityId: 2 })
  })

  it('replaces the location with rounded coordinates, clearing the city', () => {
    expect(updateRoomSchema.parse({ ...edit, latitude: 41.15794, longitude: -8.62912 }).location).toEqual(
      { cityId: null, latitude: 41.158, longitude: -8.629 },
    )
  })

  it('accepts null for the kind that is not chosen', () => {
    expect(
      updateRoomSchema.parse({ ...edit, cityId: null, latitude: 38.7, longitude: -9.1 }).location,
    ).toEqual({ cityId: null, latitude: 38.7, longitude: -9.1 })
  })

  it.each([
    ['all three null', none],
    ['only cityId null', { cityId: null }],
  ])('removes the location with %s', (_label, body) => {
    expect(updateRoomSchema.parse({ ...edit, ...body }).location).toEqual(none)
  })

  it.each([
    ['a latitude without a longitude', { latitude: 41.1 }, 'longitude', 'is required with latitude'],
    ['a longitude with a null latitude', { latitude: null, longitude: -8.6 }, 'latitude', 'is required with longitude'],
    [
      'a city and coordinates together',
      { cityId: 1, latitude: 41.1, longitude: -8.6 },
      'cityId',
      'choose a city or your current location, not both',
    ],
    ['a latitude out of range', { latitude: 91, longitude: 0 }, 'latitude', 'must be between -90 and 90'],
    ['a city id that is not an id', { cityId: '1' }, 'cityId', 'must be a whole number'],
  ])('rejects %s', (_label, body, field, message) => {
    const result = updateRoomSchema.safeParse({ ...edit, ...body })

    expect(result.success).toBe(false)
    expect(result.error?.issues.find((issue) => issue.path[0] === field)?.message).toBe(message)
  })
})
