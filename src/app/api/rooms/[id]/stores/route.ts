import { ROOM_NOT_FOUND, serverError, validationError } from '@/app/api/response'
import { formatRoomLocation, getRoomCoordinates } from '@/features/locations/model/location'
import { roomIdSchema } from '@/features/rooms/schema'
import { findRoomById } from '@/features/rooms/server/rooms'
import { rankNearbyStores } from '@/features/stores/model/nearby'
import { storeItemIdsSchema } from '@/features/stores/schema'
import { findItemSources, findStoresBySource } from '@/features/stores/server/stores'
import type { NearbyStoresResponse } from '@/features/stores/types'

type Context = { params: Promise<{ id: string }> }

/**
 * US-17a: the stores that stock the given items, nearest to the room's location first.
 * `?itemIds=4,7` are the items on the room's plan. 200 with { location, stores }:
 * `location` is null when the room has none (AT-3), and `stores` is empty when no store sells
 * the items (AT-4). 400 for a malformed id or item list, 404 for an unknown room, 500 if the
 * database fails. Unknown item ids are not an error: no store sells them.
 */
export async function GET(request: Request, { params }: Context) {
  const { id } = await params
  const roomId = roomIdSchema.safeParse(id)
  if (!roomId.success) {
    return validationError({ id: roomId.error.issues[0].message })
  }

  const searchParams = new URL(request.url).searchParams
  if (searchParams.getAll('itemIds').length > 1) {
    return validationError({ itemIds: 'must be given once, as a comma-separated list' })
  }
  const itemIds = storeItemIdsSchema.safeParse(searchParams.get('itemIds') ?? undefined)
  if (!itemIds.success) {
    return validationError({ itemIds: itemIds.error.issues[0].message })
  }

  try {
    const room = await findRoomById(roomId.data)
    if (room === null) {
      return Response.json(ROOM_NOT_FOUND, { status: 404 })
    }

    const origin = getRoomCoordinates(room)
    const label = formatRoomLocation(room)
    if (origin === null || label === null) {
      return Response.json({ location: null, stores: [] } satisfies NearbyStoresResponse)
    }

    const items = await findItemSources(itemIds.data)
    const stores = await findStoresBySource(items.map((item) => item.source))
    return Response.json({
      location: { label },
      stores: rankNearbyStores(origin, items, stores),
    } satisfies NearbyStoresResponse)
  } catch (error) {
    return serverError(
      'Failed to list nearby stores',
      'Could not load the nearby stores. Please try again later.',
      error,
    )
  }
}
