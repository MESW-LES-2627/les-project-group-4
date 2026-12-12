import 'server-only'

import { getDb } from '@/lib/db'

import type { ItemSource, StoreRow } from '../model/nearby'

/** US-17a: the retailer (Item.source) of each requested item that exists. Unknown ids are left out. */
export async function findItemSources(ids: number[]): Promise<ItemSource[]> {
  if (ids.length === 0) return []
  const rows = await getDb().item.findMany({
    where: { id: { in: ids } },
    select: { id: true, source: true },
  })
  // Back in request order, so each store's itemIds follow the request (NearbyStore.itemIds).
  const byId = new Map(rows.map((row) => [row.id, row]))
  return ids.flatMap((id) => byId.get(id) ?? [])
}

/** US-17a: every store of these retailers, with its city name. */
export async function findStoresBySource(sources: string[]): Promise<StoreRow[]> {
  if (sources.length === 0) return []
  return getDb().store.findMany({
    where: { source: { in: [...new Set(sources)] } },
    select: {
      id: true,
      name: true,
      source: true,
      address: true,
      city: { select: { name: true } },
      latitude: true,
      longitude: true,
    },
  })
}
