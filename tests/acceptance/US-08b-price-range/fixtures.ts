import { listItemsQuerySchema, readListItemsQuery } from '@/features/catalog/schema'
import type { CatalogItem } from '@/features/catalog/types'

/** One catalog item at a price, in cents. Only the price matters for these ATs. */
export function itemAt(id: number, priceCents: number, extra: Partial<CatalogItem> = {}): CatalogItem {
  return {
    id,
    slug: `item-${id}`,
    name: `Item ${id}`,
    category: 'sofa',
    widthCm: 100,
    depthCm: 80,
    heightCm: 80,
    priceCents,
    styleTags: ['nordic'],
    roomTypeTags: ['living-room'],
    ...extra,
  }
}

/**
 * Applies the `priceCents` part of a Prisma where to a list, the way Postgres does for
 * gte/lte. The database is mocked in these tests, so this shows which items the filter keeps.
 */
export function keepByPrice(
  items: CatalogItem[],
  where: { priceCents?: { gte?: number; lte?: number } } | undefined,
): CatalogItem[] {
  const price = where?.priceCents
  return items.filter(
    (item) =>
      (price?.gte === undefined || item.priceCents >= price.gte) &&
      (price?.lte === undefined || item.priceCents <= price.lte),
  )
}

export function getRequest(query = ''): Request {
  return new Request(`http://localhost/api/items${query}`)
}

/**
 * What /catalog reads from its URL on load or reload: src/app/catalog/page.tsx parses the
 * search params with readListItemsQuery and listItemsQuerySchema, as GET /api/items does.
 */
export function queryFromUrl(url: string) {
  return listItemsQuerySchema.parse(readListItemsQuery(new URL(url, 'http://localhost').searchParams))
}

/**
 * A catalog whose items cost from 0 € to 1000 €, as the page passes it to the slider (the seed
 * spans 29 € .. 499 €; a wider span keeps the issue's 300 € .. 600 € example inside it).
 */
export const PRICE_SPAN = { minEuros: 0, maxEuros: 1000 }
