import { describe, expect, it } from 'vitest'

import { distinctItemIds, formatDistance, storeItems, storesWithItem } from './format'

const store = { id: 1, name: 'Nordic Home Porto', address: 'Rua 1', city: 'Porto', distanceKm: 1, itemIds: [9, 4] }
const other = { ...store, id: 2, itemIds: [7] }

describe('formatDistance', () => {
  it('keeps one decimal under 10 km and rounds from 10 km on', () => {
    expect(formatDistance(0)).toBe('0.0 km')
    expect(formatDistance(2.44)).toBe('2.4 km')
    expect(formatDistance(9.94)).toBe('9.9 km')
    expect(formatDistance(10)).toBe('10 km')
    expect(formatDistance(45.6)).toBe('46 km')
  })
})

describe('storeItems', () => {
  it('lists the placed items the store has, in the store order, each once with its first instance', () => {
    const items = [
      { id: 'sofa-1', catalogItemId: 4, name: 'Sofa' },
      { id: 'sofa-2', catalogItemId: 4, name: 'Sofa' },
      { id: 'desk-1', catalogItemId: 7, name: 'Desk' },
      { id: 'lamp-1', catalogItemId: 9, name: 'Lamp' },
    ]
    expect(storeItems(store, items)).toEqual([
      { catalogItemId: 9, name: 'Lamp', placedId: 'lamp-1' },
      { catalogItemId: 4, name: 'Sofa', placedId: 'sofa-1' },
    ])
  })

  it('skips ids that are no longer on the plan', () => {
    expect(storeItems(store, [{ id: 'sofa-1', catalogItemId: 4, name: 'Sofa' }])).toEqual([
      { catalogItemId: 4, name: 'Sofa', placedId: 'sofa-1' },
    ])
  })
})

describe('storesWithItem', () => {
  it('keeps the stores that have the item, in order, or all of them for null', () => {
    expect(storesWithItem([store, other], 7)).toEqual([other])
    expect(storesWithItem([store, other], 4)).toEqual([store])
    expect(storesWithItem([store, other], null)).toEqual([store, other])
    expect(storesWithItem([store, other], 99)).toEqual([])
  })
})

describe('distinctItemIds', () => {
  it('sorts the catalog ids and drops repeats', () => {
    const items = [9, 4, 9, 7].map((catalogItemId) => ({ id: String(catalogItemId), catalogItemId, name: 'x' }))
    expect(distinctItemIds(items)).toEqual([4, 7, 9])
  })
})
