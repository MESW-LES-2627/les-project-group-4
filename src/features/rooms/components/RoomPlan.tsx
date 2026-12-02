'use client'

import dynamic from 'next/dynamic'
import { useCallback, useState } from 'react'

import type { Room } from '@/features/rooms/types'
import { SelectedItemCaption } from '@/features/plan/components/SelectedItemCaption'
import { useDraftLayouts } from '@/features/plan/hooks/useDraftLayouts'
import {
  describeItemProblems,
  itemStatuses,
  sameStatuses,
  summarizeItemProblems,
  type ItemStatuses,
} from '@/features/plan/model/itemStatus'
import { rotatePlacement } from '@/features/plan/model/manipulation'
import type { PlacedItemSource } from '@/features/plan/types'

const Plan2D = dynamic(
  () => import('@/features/plan/components/Plan2D').then((module) => module.Plan2D),
  {
    ssr: false,
    loading: () => <PlanLoading />,
  },
)

function PlanLoading() {
  return (
    <div className="relative flex h-80 w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary sm:h-105">
      <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:16px_16px]" />
      <p role="status" className="relative text-sm text-muted-foreground">
        Loading plan…
      </p>
    </div>
  )
}

/**
 * US-06a: the room's working layout. US-09: the items come from the session
 * draft provider, so the catalog can add to this room and they survive
 * navigation.
 */
export interface RoomPlanProps {
  room: Room
  selectedId?: string | null
  onSelect?: (id: string | null) => void
}

export function RoomPlan({ room, selectedId = null, onSelect }: RoomPlanProps) {
  const { itemsFor, addItemAt, updateItemPlacement, errorFor } = useDraftLayouts()
  const items = itemsFor(room.id)
  const selected = items.find((item) => item.id === selectedId) ?? null
  const error = errorFor(room.id)
  // US-11b: the overlaps and out-of-bounds items in words, next to their red highlight:
  // counts in the caption (always one line), every name in its tooltip. While an item is
  // being dragged, the plan reports what it draws, so the caption follows the drag too.
  const [dragStatuses, setDragStatuses] = useState<ItemStatuses | null>(null)
  const handleDragStatuses = useCallback((next: ItemStatuses | null) => {
    setDragStatuses((current) => (sameStatuses(current, next) ? current : next))
  }, [])
  const statuses = dragStatuses ?? itemStatuses(items, room)
  const problems = summarizeItemProblems(statuses)
  const problemNames = describeItemProblems(items, statuses).join(' ')

  function handleDropItem(item: PlacedItemSource, xCm: number, yCm: number) {
    addItemAt(room.id, room, item, { xCm, yCm, rotationDeg: 0 })
  }

  function handleRotateItem(id: string) {
    const item = items.find((item) => item.id === id)
    if (item === undefined) return
    updateItemPlacement(
      room.id,
      room,
      id,
      rotatePlacement(item, item, room),
    )
  }

  return (
    // The caption is always there, even before the first item, so the plan keeps its size
    // when items are added, selected or released.
    <figure className="grid gap-3 lg:h-full lg:grid-rows-[minmax(0,1fr)_auto]">
      <div className="relative h-80 min-h-0 w-full overflow-hidden rounded-lg border border-border bg-secondary sm:h-105 lg:h-full">
        <div className="relative h-full w-full">
          <Plan2D
            room={room}
            items={items}
            selectedId={selectedId}
            onSelect={onSelect}
            onDropItem={handleDropItem}
            onMoveItem={(id, placement) =>
              updateItemPlacement(room.id, room, id, placement)
            }
            onRotateItem={handleRotateItem}
            onDragStatuses={handleDragStatuses}
          />
        </div>
      </div>

      {/* Two one-line rows of fixed height: the plan above keeps its size when items are
          added, selected or released, and when problems come and go. Longer text is cut
          with an ellipsis (the tooltip names the items). */}
      <figcaption aria-live="polite" className="grid gap-1 text-sm text-muted-foreground">
        {items.length === 0 ? (
          <p className="h-5 truncate">No items on the plan yet.</p>
        ) : problems !== null ? (
          <p className="h-5 truncate text-destructive" title={problemNames}>
            {problems}
          </p>
        ) : (
          <p className="h-5 truncate">No overlaps, all items inside the room.</p>
        )}
        <div className="flex h-7 min-w-0 items-center">
          {error !== null ? (
            <span className="truncate text-destructive">{error}</span>
          ) : selected !== null ? (
            <SelectedItemCaption item={selected} onRotate={handleRotateItem} />
          ) : items.length === 0 ? (
            <span className="truncate">Drag an item from the catalog onto the plan, or click Add.</span>
          ) : (
            <span className="truncate">Click an item to select it.</span>
          )}
        </div>
      </figcaption>
    </figure>
  )
}
