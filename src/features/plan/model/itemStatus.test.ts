import { describe, expect, it } from 'vitest'

import {
  describeItemProblems,
  isInvalid,
  itemStatuses,
  statusOf,
  statusText,
  VALID_STATUS,
} from './itemStatus'

const room = { widthCm: 400, lengthCm: 300 }

function square(id: string, xCm: number, yCm: number, name = id) {
  return { id, name, widthCm: 100, depthCm: 100, xCm, yCm, rotationDeg: 0 }
}

describe('itemStatuses', () => {
  it('marks only the items that overlap as colliding', () => {
    const statuses = itemStatuses(
      [square('a', 100, 100), square('b', 150, 100), square('c', 320, 220)],
      room,
    )

    expect(statuses.get('a')).toEqual({ colliding: true, outside: false })
    expect(statuses.get('b')).toEqual({ colliding: true, outside: false })
    expect(statuses.get('c')).toEqual(VALID_STATUS)
  })

  it('marks an item past a wall as outside, and both flags when it also overlaps', () => {
    // a: x 330..430, past the 400 cm wall; b: x 250..350, inside and under a.
    const statuses = itemStatuses([square('a', 380, 100), square('b', 300, 100)], room)

    expect(statuses.get('a')).toEqual({ colliding: true, outside: true })
    expect(statuses.get('b')).toEqual({ colliding: true, outside: false })
  })

  it('has one entry per item, and none for an empty plan', () => {
    expect(itemStatuses([square('a', 100, 100)], room).size).toBe(1)
    expect(itemStatuses([], room).size).toBe(0)
  })
})

describe('statusOf', () => {
  it('treats an item the map does not know, or no map at all, as valid', () => {
    const statuses = itemStatuses([square('a', 100, 100)], room)

    expect(statusOf(statuses, 'missing')).toBe(VALID_STATUS)
    expect(statusOf(undefined, 'a')).toBe(VALID_STATUS)
  })
})

describe('isInvalid and statusText', () => {
  it.each([
    [{ colliding: false, outside: false }, false, null],
    [{ colliding: true, outside: false }, true, 'overlaps'],
    [{ colliding: false, outside: true }, true, 'outside'],
    [{ colliding: true, outside: true }, true, 'overlaps · outside'],
  ])('%o is invalid: %s, label text: %s', (status, invalid, text) => {
    expect(isInvalid(status)).toBe(invalid)
    expect(statusText(status)).toBe(text)
  })
})

describe('describeItemProblems', () => {
  it('is empty when nothing is wrong', () => {
    const items = [square('a', 100, 100), square('b', 300, 100)]

    expect(describeItemProblems(items, itemStatuses(items, room))).toEqual([])
  })

  it('names the overlapping items, then the ones outside, in plan order', () => {
    const items = [
      square('rug', 380, 250, 'Rug'),
      square('sofa', 100, 100, 'Sofa'),
      square('desk', 150, 100, 'Desk'),
    ]

    expect(describeItemProblems(items, itemStatuses(items, room))).toEqual([
      'Overlapping: Sofa, Desk.',
      'Outside the room: Rug.',
    ])
  })

  it('names at most three items per problem and counts the rest', () => {
    // Five chairs stacked on one spot: all of them overlap.
    const items = ['A', 'B', 'C', 'D', 'E'].map((name) => square(name, 100, 100, name))

    expect(describeItemProblems(items, itemStatuses(items, room))).toEqual([
      'Overlapping: A, B, C and 2 more.',
    ])
  })

  it('names exactly three items without a count', () => {
    const items = ['A', 'B', 'C'].map((name) => square(name, 100, 100, name))

    expect(describeItemProblems(items, itemStatuses(items, room))).toEqual([
      'Overlapping: A, B, C.',
    ])
  })

  it('names two items with the same name once each', () => {
    const items = [square('a', 100, 100, 'Chair'), square('b', 150, 100, 'Chair')]

    expect(describeItemProblems(items, itemStatuses(items, room))).toEqual([
      'Overlapping: Chair, Chair.',
    ])
  })
})
