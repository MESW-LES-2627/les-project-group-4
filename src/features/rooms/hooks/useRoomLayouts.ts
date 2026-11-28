import { useCallback, useMemo, useState } from 'react'

import { toLayoutWithItems, visibleLayouts, withSavedLayouts } from '../model/savedLayouts'
import type { LayoutDetails, LayoutWithItems } from '../types'

/**
 * US-14b AT-5 / US-05 / US-04: the room's saved layouts as the page shows them. A layout saved
 * or deleted on this page joins or leaves the list at once, before `router.refresh()` brings
 * the new server list, so every part of the page (the list, the save form, the edit and
 * delete-room warnings) counts the same layouts.
 */
export function useRoomLayouts(layouts: readonly LayoutWithItems[]) {
  const [savedHere, setSavedHere] = useState<readonly LayoutWithItems[]>([])
  const [deletedIds, setDeletedIds] = useState<ReadonlySet<number>>(new Set())

  const visible = useMemo(
    () => visibleLayouts(withSavedLayouts(layouts, savedHere), deletedIds),
    [layouts, savedHere, deletedIds],
  )

  const markSaved = useCallback((layout: LayoutDetails) => {
    setSavedHere((saved) => [
      ...saved.filter((other) => other.id !== layout.id),
      toLayoutWithItems(layout),
    ])
  }, [])

  const markDeleted = useCallback((id: number) => {
    setDeletedIds((ids) => new Set(ids).add(id))
  }, [])

  return { visible, markSaved, markDeleted }
}
