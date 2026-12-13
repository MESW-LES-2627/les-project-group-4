import { z } from 'zod'

import { idSchema } from '@/lib/validation'

/** The most item ids one request may carry (a plan never holds this many distinct items). */
export const MAX_STORE_ITEM_IDS = 100

/**
 * US-17a: the `itemIds` query of GET /api/rooms/[id]/stores: a comma-separated list of catalog
 * item ids ("4,7,9"). Missing or empty means no items (AT-4: an empty list, not an error).
 * Repeated ids are dropped, keeping the first, so the response order follows the request.
 */
export const storeItemIdsSchema = z
  .string()
  .optional()
  .transform((raw) => (raw === undefined || raw.trim() === '' ? [] : raw.split(',')))
  .pipe(
    z
      .array(
        z
          .string()
          .trim()
          .regex(/^[1-9]\d*$/, { error: 'must be a comma-separated list of item ids' })
          .transform(Number)
          .pipe(idSchema),
      )
      .max(MAX_STORE_ITEM_IDS, { error: `must have at most ${MAX_STORE_ITEM_IDS} item ids` }),
  )
  .transform((ids) => [...new Set(ids)])
