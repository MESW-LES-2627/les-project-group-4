import { REQUEST_TIMEOUT_MS, request, type ApiResult } from '@/lib/http'

import type { NearbyStoresResponse } from './types'

/**
 * US-17b: the stores that stock the given catalog items, nearest to the room first
 * (GET /api/rooms/[id]/stores, US-17a). `signal` lets the caller abort a request whose
 * answer is no longer wanted; the request still gives up after REQUEST_TIMEOUT_MS.
 */
export function getNearbyStores(
  roomId: number,
  itemIds: readonly number[],
  signal?: AbortSignal,
): Promise<ApiResult<NearbyStoresResponse>> {
  return request<NearbyStoresResponse>(`/api/rooms/${roomId}/stores?itemIds=${itemIds.join(',')}`, {
    method: 'GET',
    signal:
      signal === undefined
        ? undefined
        : AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  })
}
