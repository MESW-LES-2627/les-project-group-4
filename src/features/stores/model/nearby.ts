import { distanceKm } from '@/features/locations/model/distance'
import type { Coordinates } from '@/features/locations/types'

import type { NearbyStore } from '../types'

/** A store row as read from the database, before the distance is known. */
export interface StoreRow {
  id: number
  name: string
  source: string
  address: string
  city: { name: string }
  latitude: number
  longitude: number
}

/** A requested catalog item and the retailer that sells it (Item.source). */
export interface ItemSource {
  id: number
  source: string
}

/**
 * US-17a AT-1 / AT-2: the stores that stock at least one of the items, nearest to `origin`
 * first. A store stocks every item of its retailer (Store.source = Item.source).
 * `items` is in request order, so each store's `itemIds` is too. Ties are broken by name,
 * then id, so the order is stable.
 */
export function rankNearbyStores(
  origin: Coordinates,
  items: ItemSource[],
  stores: StoreRow[],
): NearbyStore[] {
  return stores
    .map((store) => ({
      id: store.id,
      name: store.name,
      address: store.address,
      city: store.city.name,
      exactKm: distanceKm(origin, store),
      itemIds: items.filter((item) => item.source === store.source).map((item) => item.id),
    }))
    .filter((store) => store.itemIds.length > 0)
    .toSorted((a, b) => a.exactKm - b.exactKm || a.name.localeCompare(b.name) || a.id - b.id)
    .map(({ exactKm, ...store }) => ({ ...store, distanceKm: Math.round(exactKm * 10) / 10 }))
}
