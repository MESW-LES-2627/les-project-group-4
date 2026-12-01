import { describe, expect, it } from 'vitest'

import type { City } from '../types'

import {
  CURRENT_LOCATION_LABEL,
  formatRoomLocation,
  getRoomCoordinates,
  resolveRoomLocation,
  toLocationInput,
} from './location'

const porto: City = { id: 1, name: 'Porto', latitude: 41.1579, longitude: -8.6291 }
const lisbon: City = { id: 2, name: 'Lisbon', latitude: 38.7223, longitude: -9.1393 }

const noLocation = { city: null, latitude: null, longitude: null }
const withCity = { ...noLocation, city: porto }
const withCoordinates = { city: null, latitude: 41.15, longitude: -8.61 }
const withBoth = { city: porto, latitude: 41.15, longitude: -8.61 }

describe('CURRENT_LOCATION_LABEL', () => {
  it('is the label shown for coordinates with no city', () => {
    expect(CURRENT_LOCATION_LABEL).toBe('Current location')
  })
})

describe('resolveRoomLocation', () => {
  it('prefers the city, then the coordinates, then none', () => {
    expect(resolveRoomLocation(withCity)).toEqual({ kind: 'city', city: porto })
    expect(resolveRoomLocation(withCoordinates)).toEqual({
      kind: 'coordinates',
      latitude: 41.15,
      longitude: -8.61,
    })
    expect(resolveRoomLocation(noLocation)).toEqual({ kind: 'none' })
  })

  it('prefers the city even when coordinates are also stored', () => {
    expect(resolveRoomLocation(withBoth)).toEqual({ kind: 'city', city: porto })
  })

  it('treats half a pair of coordinates as no location', () => {
    expect(resolveRoomLocation({ city: null, latitude: 41.1, longitude: null })).toEqual({
      kind: 'none',
    })
    expect(resolveRoomLocation({ city: null, latitude: null, longitude: -8.6 })).toEqual({
      kind: 'none',
    })
  })
})

describe('formatRoomLocation', () => {
  it('AT-1: shows the city name', () => {
    expect(formatRoomLocation(withCity)).toBe('Porto')
    expect(formatRoomLocation({ ...noLocation, city: lisbon })).toBe('Lisbon')
  })

  it('AT-2: shows "Current location" for coordinates without a city', () => {
    expect(formatRoomLocation(withCoordinates)).toBe(CURRENT_LOCATION_LABEL)
  })

  it('prefers the city name when both are stored', () => {
    expect(formatRoomLocation(withBoth)).toBe('Porto')
  })

  it('returns null when the room has no location', () => {
    expect(formatRoomLocation(noLocation)).toBeNull()
  })
})

describe('getRoomCoordinates (AT-5: reuse the saved location)', () => {
  it("uses the city's coordinates", () => {
    expect(getRoomCoordinates(withCity)).toEqual({ latitude: 41.1579, longitude: -8.6291 })
    expect(getRoomCoordinates({ ...noLocation, city: lisbon })).toEqual({
      latitude: 38.7223,
      longitude: -9.1393,
    })
  })

  it('uses the saved browser coordinates', () => {
    expect(getRoomCoordinates(withCoordinates)).toEqual({ latitude: 41.15, longitude: -8.61 })
  })

  it("prefers the city's coordinates when both are stored", () => {
    expect(getRoomCoordinates(withBoth)).toEqual({ latitude: 41.1579, longitude: -8.6291 })
  })

  it('returns null when the room has no location', () => {
    expect(getRoomCoordinates(noLocation)).toBeNull()
  })
})

describe('toLocationInput (AT-5: reuse the last room\'s location)', () => {
  it('turns a city into its id', () => {
    expect(toLocationInput(withCity)).toEqual({ cityId: 1 })
  })

  it('keeps browser coordinates', () => {
    expect(toLocationInput(withCoordinates)).toEqual({ latitude: 41.15, longitude: -8.61 })
  })

  it('prefers the city when both are stored', () => {
    expect(toLocationInput(withBoth)).toEqual({ cityId: 1 })
  })

  it('gives no location for a room without one', () => {
    expect(toLocationInput(noLocation)).toEqual({})
  })
})
