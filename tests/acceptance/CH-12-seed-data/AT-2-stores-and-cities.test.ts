import { describe, expect, it } from 'vitest'

import { SAMPLE_SOURCES, SEED_CITIES, SEED_ITEMS, SEED_STORES } from '../../../prisma/seed-data'

const PLACEHOLDER_STREET = /fict[ií]cia|demonstra[cç][aã]o|imagin[aá]ria|exemplo|amostra|teste|prot[oó]tipo/i

describe(
  'AT-2 — Stores and cities: every retailer has items and stores, spread across at least 10 cities',
  { tags: ['acceptance', 'CH-12', 'AT-2'] },
  () => {
    it('has a fourth sample retailer', () => {
      expect(SAMPLE_SOURCES.length).toBeGreaterThanOrEqual(4)
      for (const source of SAMPLE_SOURCES) expect(source).toMatch(/^sample-/)
    })

    it('every sample retailer has items and shops in several cities', () => {
      for (const source of SAMPLE_SOURCES) {
        expect(SEED_ITEMS.some((item) => item.source === source), source).toBe(true)
        const cities = new Set(SEED_STORES.filter((store) => store.source === source).map((s) => s.citySlug))
        expect(cities.size, source).toBeGreaterThanOrEqual(3)
      }
    })

    it('every store is in a seeded city, close to it', () => {
      for (const store of SEED_STORES) {
        const city = SEED_CITIES.find((c) => c.slug === store.citySlug)
        expect(city, store.slug).toBeDefined()
        expect(Math.abs(store.latitude - city!.latitude), store.slug).toBeLessThan(0.1)
        expect(Math.abs(store.longitude - city!.longitude), store.slug).toBeLessThan(0.1)
      }
    })

    it('every seeded city has at least one store, and stores are in at least 10 cities', () => {
      const storeCities = new Set(SEED_STORES.map((store) => store.citySlug))

      for (const city of SEED_CITIES) expect(storeCities.has(city.slug), city.slug).toBe(true)
      expect(storeCities.size).toBeGreaterThanOrEqual(10)
    })

    it('city and store slugs are unique', () => {
      const citySlugs = SEED_CITIES.map((city) => city.slug)
      const storeSlugs = SEED_STORES.map((store) => store.slug)

      expect(new Set(citySlugs).size).toBe(citySlugs.length)
      expect(new Set(storeSlugs).size).toBe(storeSlugs.length)
    })

    it('store addresses are plausible street addresses, not placeholders', () => {
      for (const store of SEED_STORES) {
        expect(store.address, store.slug).not.toMatch(PLACEHOLDER_STREET)
        expect(store.address, store.slug).toMatch(/^(Rua|Avenida|Largo|Praça|Travessa) .+ \d+$/)
        expect(store.address.length, store.slug).toBeLessThanOrEqual(255)
      }
    })
  },
)
