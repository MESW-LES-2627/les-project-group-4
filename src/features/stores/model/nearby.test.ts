import { describe, expect, it } from 'vitest'

import { rankNearbyStores, type StoreRow } from './nearby'

const porto = { latitude: 41.1579, longitude: -8.6291 }

const store = (id: number, name: string, source: string, latitude: number, longitude: number): StoreRow => ({
  id,
  name,
  source,
  address: `Street ${id}`,
  city: { name: 'City' },
  latitude,
  longitude,
})

const nordicLisboa = store(1, 'Nordic Lisboa', 'nordic', 38.7369, -9.1427)
const nordicPorto = store(2, 'Nordic Porto', 'nordic', 41.1621, -8.6219)
const modernaBraga = store(3, 'Moderna Braga', 'moderna', 41.5502, -8.4201)
const classicoPorto = store(4, 'Classico Porto', 'classico', 41.1496, -8.6109)

describe('rankNearbyStores', () => {
  it('keeps only the stores whose retailer sells one of the items', () => {
    const ranked = rankNearbyStores(porto, [{ id: 10, source: 'nordic' }], [nordicLisboa, modernaBraga, nordicPorto])

    expect(ranked.map((s) => s.id)).toEqual([2, 1])
  })

  it('sorts nearest first and rounds the distance to 0.1 km', () => {
    const items = [
      { id: 10, source: 'nordic' },
      { id: 11, source: 'moderna' },
    ]
    const ranked = rankNearbyStores(porto, items, [nordicLisboa, modernaBraga, nordicPorto])

    expect(ranked.map((s) => s.name)).toEqual(['Nordic Porto', 'Moderna Braga', 'Nordic Lisboa'])
    for (const s of ranked) expect(Number.isInteger(s.distanceKm * 10)).toBe(true)
    expect(ranked[0].distanceKm).toBeLessThan(1)
  })

  it('lists the requested items each store has, in request order', () => {
    const items = [
      { id: 12, source: 'nordic' },
      { id: 11, source: 'moderna' },
      { id: 10, source: 'nordic' },
    ]
    const [first] = rankNearbyStores(porto, items, [nordicPorto])

    expect(first.itemIds).toEqual([12, 10])
  })

  it('breaks distance ties by name, then id', () => {
    const a = store(8, 'B shop', 'nordic', 41, -8)
    const b = store(7, 'A shop', 'nordic', 41, -8)
    const c = store(6, 'A shop', 'nordic', 41, -8)
    const ranked = rankNearbyStores(porto, [{ id: 1, source: 'nordic' }], [a, b, c])

    expect(ranked.map((s) => s.id)).toEqual([6, 7, 8])
  })

  it('returns the public shape only: no source, coordinates, stock or price', () => {
    const [first] = rankNearbyStores(porto, [{ id: 1, source: 'classico' }], [classicoPorto])

    expect(Object.keys(first).toSorted()).toEqual(['address', 'city', 'distanceKm', 'id', 'itemIds', 'name'])
  })

  it('is empty with no items or no matching store', () => {
    expect(rankNearbyStores(porto, [], [nordicPorto])).toEqual([])
    expect(rankNearbyStores(porto, [{ id: 1, source: 'other' }], [nordicPorto])).toEqual([])
  })
})
