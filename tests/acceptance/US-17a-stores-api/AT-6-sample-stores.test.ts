import { describe, expect, it } from 'vitest'

import { SAMPLE_SOURCES, SEED_CITIES, SEED_STORES } from '../../../prisma/seed-data'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

describe(
  'AT-6 — Sample stores: every sample retailer has a store, every store is in a seeded city, and no field claims live data',
  { tags: ['acceptance', 'US-17a', 'AT-6'] },
  () => {
    it('every sample retailer has at least one store', () => {
      for (const source of SAMPLE_SOURCES) {
        expect(SEED_STORES.some((store) => store.source === source)).toBe(true)
      }
    })

    it('every store is in a seeded city, close to it', () => {
      for (const store of SEED_STORES) {
        const city = SEED_CITIES.find((c) => c.slug === store.citySlug)
        expect(city, store.slug).toBeDefined()
        expect(Math.abs(store.latitude - city!.latitude)).toBeLessThan(0.1)
        expect(Math.abs(store.longitude - city!.longitude)).toBeLessThan(0.1)
      }
    })

    it('stores have unique, URL-safe slugs (the upsert key)', () => {
      const slugs = SEED_STORES.map((store) => store.slug)
      expect(new Set(slugs).size).toBe(slugs.length)
      for (const slug of slugs) expect(slug).toMatch(SLUG)
    })

    it('a store has no stock, price or opening-hours field', () => {
      const allowed = ['address', 'citySlug', 'latitude', 'longitude', 'name', 'slug', 'source']
      for (const store of SEED_STORES) expect(Object.keys(store).toSorted()).toEqual(allowed)
    })

    it('the stores are spread so the nearest one depends on the city', () => {
      expect(new Set(SEED_STORES.map((store) => store.citySlug)).size).toBeGreaterThanOrEqual(5)
    })
  },
)
