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

/** The caption names at most this many items per problem, then says how many more. */
export const MAX_NAMED_ITEMS = 3

/** "Sofa, Desk, Rug" or, past MAX_NAMED_ITEMS, "Sofa, Desk, Rug and 2 more". */
function nameList(names: string[]): string {
  if (names.length <= MAX_NAMED_ITEMS) return names.join(', ')
  const shown = names.slice(0, MAX_NAMED_ITEMS).join(', ')
  return `${shown} and ${names.length - MAX_NAMED_ITEMS} more`
}

/**
 * The plan caption's summary of what is wrong, one sentence per problem, e.g.
 * "Overlapping: Sofa, Desk." and "Outside the room: Rug.". Each names at most
 * MAX_NAMED_ITEMS items, so the caption stays short. Empty when all is fine.
 */
export function describeItemProblems(
  items: readonly { id: string; name: string }[],
  statuses: ItemStatuses,
): string[] {
  const named = (pick: (status: ItemStatus) => boolean) =>
    items.filter((item) => pick(statusOf(statuses, item.id))).map((item) => item.name)

  const lines: string[] = []
  const overlapping = named((status) => status.colliding)
  if (overlapping.length > 0) lines.push(`Overlapping: ${nameList(overlapping)}.`)
  const outside = named((status) => status.outside)
  if (outside.length > 0) lines.push(`Outside the room: ${nameList(outside)}.`)
  return lines
}
