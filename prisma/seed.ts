// CH-02: idempotent seed for cities and catalog items; US-17a: and stores.
// Run with `npm run db:seed` (Prisma calls this file via prisma.config.ts).
// Every upsert is keyed by `slug`, so running the seed again updates rows in
// place: ids stay the same and layouts that reference items never break.

import 'dotenv/config'

// The app's client (src/lib/db.ts): one place for the connection setup.
import { getDb } from '../src/lib/db'
import { SEED_CITIES, SEED_ITEMS, SEED_STORES } from './seed-data'

async function main(): Promise<void> {
  const db = getDb()

  try {
    for (const { slug, ...data } of SEED_CITIES) {
      await db.city.upsert({ where: { slug }, create: { slug, ...data }, update: data })
    }
    for (const { slug, ...data } of SEED_ITEMS) {
      await db.item.upsert({ where: { slug }, create: { slug, ...data }, update: data })
    }
    // US-17a: stores point to their city by slug; the ids come from the cities upserted above.
    const cities = await db.city.findMany({ select: { id: true, slug: true } })
    const cityIds = new Map(cities.map((city) => [city.slug, city.id]))
    for (const { slug, citySlug, ...data } of SEED_STORES) {
      const cityId = cityIds.get(citySlug)
      if (cityId === undefined) {
        throw new Error(`Store ${slug} is in an unknown city: ${citySlug}`)
      }
      await db.store.upsert({
        where: { slug },
        create: { slug, cityId, ...data },
        update: { cityId, ...data },
      })
    }
    console.log(
      `Seeded ${SEED_CITIES.length} cities, ${SEED_ITEMS.length} items and ${SEED_STORES.length} stores.`,
    )
  } finally {
    await db.$disconnect()
  }
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error)
  process.exitCode = 1
})
