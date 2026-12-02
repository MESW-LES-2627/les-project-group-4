import type { PlacedItem } from '@/features/plan/model/layout'
import type { ApiError } from '@/lib/http'

import type { LayoutDetails, LayoutSummary, LayoutWithItems } from '../types'

/** US-14b AT-1: "1 item", "3 items". */
export function formatItemCount(count: number): string {
  return count === 1 ? '1 item' : `${count} items`
}

/**
 * US-14b AT-5: the layouts still to show once some were deleted on this page.
 * The list comes from the server, so a refresh after a save keeps the deleted ones hidden.
 */
export function visibleLayouts<T extends LayoutSummary>(
  layouts: readonly T[],
  deletedIds: ReadonlySet<number>,
): T[] {
  return layouts.filter((layout) => !deletedIds.has(layout.id))
}

/** US-13b: a layout just saved on this page, in the shape of the room's list (with its items). */
export function toLayoutWithItems(layout: LayoutDetails): LayoutWithItems {
  return {
    id: layout.id,
    name: layout.name,
    itemCount: layout.items.length,
    updatedAt: layout.updatedAt,
    items: layout.items,
  }
}

/**
 * US-13b / US-05: the server's list plus the layouts saved on this page that it does not have
 * yet, because `router.refresh()` has not brought them. Once the server has a layout, its copy
 * is used. The result keeps the server's order: by name, then id.
 */
export function withSavedLayouts<T extends LayoutSummary>(
  layouts: readonly T[],
  saved: readonly T[],
): T[] {
  const known = new Set(layouts.map((layout) => layout.id))
  const missing = saved.filter((layout) => !known.has(layout.id))
  if (missing.length === 0) return [...layouts]
  return [...layouts, ...missing].sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id)
}

/**
 * US-13b / US-14b: the name for the "Saved …" confirmation, or null once that layout
 * is no longer in the room's list (deleted after it was saved).
 */
export function savedConfirmation(
  saved: { id: number; name: string } | null,
  layouts: readonly LayoutSummary[],
): string | null {
  if (saved === null) return null
  return layouts.some((layout) => layout.id === saved.id) ? saved.name : null
}

/**
 * US-14b AT-5: whether a failed delete still means the layout is gone.
 * A 404 means another tab already deleted it, so it leaves the list like a successful delete.
 */
export function isAlreadyDeleted(error: ApiError): boolean {
  return error.status === 404
}

/**
 * US-14b AT-3: a saved layout as items for the plan, with the same positions and rotations.
 * The draft id is derived from the saved row, so it stays unique within the layout.
 */
export function toDraftItems(layout: LayoutDetails): PlacedItem[] {
  return layout.items.map((item) => ({
    id: `saved-${layout.id}-${item.id}`,
    catalogItemId: item.catalogItemId,
    name: item.name,
    widthCm: item.widthCm,
    depthCm: item.depthCm,
    priceCents: item.priceCents,
    xCm: item.xCm,
    yCm: item.yCm,
    rotationDeg: item.rotationDeg,
  }))
}

/**
 * US-14b AT-4: opening a layout replaces the plan, so ask first when the plan has items.
 * The draft does not track what was saved, so any item counts as work to keep.
 */
export function needsReplaceConfirmation(currentItems: readonly PlacedItem[]): boolean {
  return currentItems.length > 0
}

/** US-14b AT-6: the message for the not-found state. */
export const LAYOUT_NOT_FOUND_MESSAGE = 'This layout no longer exists. The plan was not changed.'

/**
 * US-14b AT-6: what to show when opening fails. A 404 means the layout is gone, so it also
 * leaves the list; anything else keeps it and shows the API message.
 */
export function describeOpenError(error: ApiError): { message: string; missing: boolean } {
  if (error.status === 404) {
    return { message: LAYOUT_NOT_FOUND_MESSAGE, missing: true }
  }
  return { message: error.message, missing: false }
}
