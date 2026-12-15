import { useEffect, useState } from 'react'

import { getRoomCoordinates } from '@/features/locations/model/location'
import type { LocatedRoom } from '@/features/locations/types'
import type { ApiResult } from '@/lib/http'

import { getNearbyStores } from '../api'
import { distinctItemIds, type PlacedItemName } from '../model/format'
import type { NearbyStoresResponse } from '../types'

/** How long the placed items must stay the same before the stores are asked for. */
export const NEARBY_STORES_DEBOUNCE_MS = 300

/** Shown when the stores could not be asked for at all (an unexpected error in the browser). */
export const STORES_FAILED_MESSAGE = 'Could not load the stores. Please try again.'

/** What the stores panel shows (US-17b). */
export type NearbyStoresState =
  | { kind: 'no-items' }
  | { kind: 'no-location' }
  /** `previous` is the last list shown, kept on screen while the new one loads. */
  | { kind: 'loading'; previous: NearbyStoresResponse | null }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; data: NearbyStoresResponse }

interface Answer {
  key: string
  result: ApiResult<NearbyStoresResponse>
}

/**
 * US-17b: the stores that stock the items placed on the room's plan, from
 * GET /api/rooms/[id]/stores. The request depends only on the room, its location and the
 * distinct catalog ids of the placed items, so dragging or rotating an item does not ask
 * again. A change waits NEARBY_STORES_DEBOUNCE_MS, and only the answer for the current items
 * and location is shown: an older one that arrives late is ignored.
 * No request is sent when the plan is empty or the room has no location.
 */
export function useNearbyStores(
  room: LocatedRoom & { id: number },
  items: readonly PlacedItemName[],
): { state: NearbyStoresState; retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<Answer | null>(null)

  const roomId = room.id
  const itemKey = distinctItemIds(items).join(',')
  const hasLocation = getRoomCoordinates(room) !== null
  const locationKey = `${room.city?.id ?? ''}:${room.latitude ?? ''}:${room.longitude ?? ''}`
  const requestKey = `${roomId}|${locationKey}|${itemKey}|${attempt}`
  const shouldFetch = itemKey !== '' && hasLocation

  useEffect(() => {
    if (!shouldFetch) return

    const controller = new AbortController()
    const timer = setTimeout(() => {
      const itemIds = itemKey.split(',').map(Number)
      // Anything that throws, even before the request starts, ends in the error state with
      // "Try again" instead of leaving the panel on "Looking for stores…".
      void Promise.resolve()
        .then(() => getNearbyStores(roomId, itemIds, controller.signal))
        .catch((): ApiResult<NearbyStoresResponse> => ({
          ok: false,
          error: { status: 0, message: STORES_FAILED_MESSAGE, fieldErrors: {} },
        }))
        .then((result) => {
          // Cleaned up meanwhile: the items, the location or the page changed.
          if (!controller.signal.aborted) setAnswer({ key: requestKey, result })
        })
    }, NEARBY_STORES_DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [shouldFetch, roomId, itemKey, requestKey])

  const retry = () => setAttempt((count) => count + 1)

  if (itemKey === '') return { state: { kind: 'no-items' }, retry }
  if (!hasLocation) return { state: { kind: 'no-location' }, retry }

  if (answer === null || answer.key !== requestKey) {
    const previous = answer?.result.ok ? answer.result.data : null
    return { state: { kind: 'loading', previous }, retry }
  }
  if (!answer.result.ok) {
    return { state: { kind: 'error', message: answer.result.error.message }, retry }
  }
  if (answer.result.data.location === null) {
    // The server found no location (e.g. it was removed in another tab).
    return { state: { kind: 'no-location' }, retry }
  }
  return { state: { kind: 'ready', data: answer.result.data }, retry }
}
