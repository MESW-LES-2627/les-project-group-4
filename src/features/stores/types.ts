// Types for the stores API (US-17a), served by GET /api/rooms/[id]/stores.

/** One store that stocks at least one of the requested items. */
export interface NearbyStore {
  id: number
  name: string
  address: string
  /** The name of the seeded city the store is in. */
  city: string
  /** Straight-line distance from the room's location, in km, rounded to 0.1. */
  distanceKm: number
  /** The requested item ids this store has (its retailer sells them), in request order. */
  itemIds: number[]
}

/**
 * Body of GET /api/rooms/[id]/stores. `location` is null when the room has no location
 * (US-17 AT-3): then `stores` is always empty, because there is nothing to measure from.
 */
export interface NearbyStoresResponse {
  location: { label: string } | null
  stores: NearbyStore[]
}
