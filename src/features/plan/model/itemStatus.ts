/**
 * US-11b — how each placed item is drawn, from the US-11a collision report.
 * Pure functions: the plan scene, the item labels and the plan caption all
 * read the same statuses, so they always agree.
 */

import { findCollisions, type CollisionItem } from '@/features/plan/model/collision'
import type { RoomSize } from '@/features/plan/model/geometry'

export interface ItemStatus {
  /** AT-1: overlaps at least one other item. */
  colliding: boolean
  /** AT-4: partly or fully outside the room. */
  outside: boolean
}

/** AT-2: an item with nothing wrong keeps its normal look. */
export const VALID_STATUS: ItemStatus = { colliding: false, outside: false }

export type ItemStatuses = ReadonlyMap<string, ItemStatus>

/**
 * The status of every item, recomputed from the items as they are now, so it
 * follows add, remove, drag and rotate (AT-3).
 */
export function itemStatuses(items: readonly CollisionItem[], room: RoomSize): ItemStatuses {
  const report = findCollisions(items, room)
  const colliding = new Set(report.colliding)
  const outside = new Set(report.outOfBounds)
  return new Map(
    items.map((item) => [
      item.id,
      { colliding: colliding.has(item.id), outside: outside.has(item.id) },
    ]),
  )
}

/** True when both give every item the same status, so a caller can skip a redundant update. */
export function sameStatuses(a: ItemStatuses | null, b: ItemStatuses | null): boolean {
  if (a === b) return true
  if (a === null || b === null || a.size !== b.size) return false
  for (const [id, status] of a) {
    const other = b.get(id)
    if (other?.colliding !== status.colliding || other.outside !== status.outside) return false
  }
  return true
}

/** The status of one item; an item the map does not know is valid. */
export function statusOf(statuses: ItemStatuses | undefined, id: string): ItemStatus {
  return statuses?.get(id) ?? VALID_STATUS
}

export function isInvalid(status: ItemStatus): boolean {
  return status.colliding || status.outside
}

/** The words added to an item's label, so the problem is not shown by colour alone. */
export function statusText(status: ItemStatus): string | null {
  if (status.colliding && status.outside) return 'overlaps · outside'
  if (status.colliding) return 'overlaps'
  if (status.outside) return 'outside'
  return null
}

/**
 * The plan caption's line about what is wrong, in counts so it always fits on one
 * line, e.g. "2 items overlap. 1 item is outside the room.". The items themselves
 * are named by their red labels on the plan. Null when all is fine.
 */
export function summarizeItemProblems(statuses: ItemStatuses): string | null {
  const all = [...statuses.values()]
  const overlapping = all.filter((status) => status.colliding).length
  const outside = all.filter((status) => status.outside).length

  const parts: string[] = []
  if (overlapping > 0) parts.push(`${overlapping} items overlap.`)
  if (outside === 1) parts.push('1 item is outside the room.')
  if (outside > 1) parts.push(`${outside} items are outside the room.`)
  return parts.length > 0 ? parts.join(' ') : null
}

/**
 * The same problems with every item named, one sentence per problem, e.g.
 * "Overlapping: Sofa, Desk." and "Outside the room: Rug.". Shown as the caption's
 * tooltip. Empty when all is fine.
 */
export function describeItemProblems(
  items: readonly { id: string; name: string }[],
  statuses: ItemStatuses,
): string[] {
  const named = (pick: (status: ItemStatus) => boolean) =>
    items.filter((item) => pick(statusOf(statuses, item.id))).map((item) => item.name)

  const lines: string[] = []
  const overlapping = named((status) => status.colliding)
  if (overlapping.length > 0) lines.push(`Overlapping: ${overlapping.join(', ')}.`)
  const outside = named((status) => status.outside)
  if (outside.length > 0) lines.push(`Outside the room: ${outside.join(', ')}.`)
  return lines
}
