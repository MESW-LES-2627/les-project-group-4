import type { NearbyStore } from '../types'

/**
 * US-17b AT-2: a store's distance as the panel shows it. Under 10 km it keeps one decimal
 * ("2.4 km"), from 10 km on it is rounded to whole km ("12 km").
 */
export function formatDistance(distanceKm: number): string {
  return distanceKm < 10 ? `${distanceKm.toFixed(1)} km` : `${Math.round(distanceKm)} km`
}

/** An item placed on the plan, as the panel needs it (structural: stores does not import plan). */
export interface PlacedItemName {
  /** The placed instance, the id the plan selects. */
  id: string
  catalogItemId: number
  name: string
}

/** One item a store has, with the first placed instance of it (what selecting it selects). */
export interface StoreItem {
  catalogItemId: number
  name: string
  placedId: string
}

/**
 * US-17b AT-1: the placed items a store has, in the store's item order. The same catalog item
 * placed twice is listed once, with its first placed instance.
 */
export function storeItems(store: NearbyStore, items: readonly PlacedItemName[]): StoreItem[] {
  const first = new Map<number, PlacedItemName>()
  for (const item of items) {
    if (!first.has(item.catalogItemId)) first.set(item.catalogItemId, item)
  }
  return [...new Set(store.itemIds)].flatMap((catalogItemId) => {
    const item = first.get(catalogItemId)
    return item === undefined ? [] : [{ catalogItemId, name: item.name, placedId: item.id }]
  })
}

/** US-17b: the stores that have the given catalog item (all of them when it is null). */
export function storesWithItem(
  stores: readonly NearbyStore[],
  catalogItemId: number | null,
): NearbyStore[] {
  return catalogItemId === null ? [...stores] : stores.filter((store) => store.itemIds.includes(catalogItemId))
}

/**
 * The distinct catalog ids of the placed items, sorted. Moving or rotating an item keeps the
 * same list, so the panel only asks the server again when the set of items changes.
 */
export function distinctItemIds(items: readonly PlacedItemName[]): number[] {
  return [...new Set(items.map((item) => item.catalogItemId))].sort((a, b) => a - b)
}
