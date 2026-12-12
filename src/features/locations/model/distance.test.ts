import { describe, expect, it } from 'vitest'

import { distanceKm } from './distance'

const porto = { latitude: 41.1579, longitude: -8.6291 }
const lisboa = { latitude: 38.7223, longitude: -9.1393 }
const faro = { latitude: 37.0194, longitude: -7.9322 }

describe('distanceKm', () => {
  it('is 0 for the same point', () => {
    expect(distanceKm(porto, porto)).toBe(0)
  })

  it('matches the known great-circle distance Porto to Lisboa (about 274 km)', () => {
    expect(distanceKm(porto, lisboa)).toBeCloseTo(274, -1)
  })

  it('is symmetric', () => {
    expect(distanceKm(porto, faro)).toBeCloseTo(distanceKm(faro, porto), 9)
  })

  it('orders cities as on the map: Lisboa is nearer to Porto than Faro', () => {
    expect(distanceKm(porto, lisboa)).toBeLessThan(distanceKm(porto, faro))
  })

  it('handles the antimeridian and the poles without NaN', () => {
    expect(distanceKm({ latitude: 0, longitude: 179.9 }, { latitude: 0, longitude: -179.9 })).toBeCloseTo(22.2, 0)
    expect(distanceKm({ latitude: 90, longitude: 0 }, { latitude: -90, longitude: 0 })).toBeCloseTo(20015, -1)
  })
})
