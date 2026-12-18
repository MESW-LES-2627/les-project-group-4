'use client'

import { useRef, useState } from 'react'

import type { LayoutWithItems, Room } from '@/features/rooms/types'
import type { CatalogItem } from '@/features/catalog/types'
import type { City } from '@/features/locations/types'
import { RoomCatalog } from '@/features/catalog/components/RoomCatalog'
import { DeleteRoom } from '@/features/rooms/components/DeleteRoom'
import { EditRoom } from '@/features/rooms/components/EditRoom'
import { RegisterCurrentRoom } from '@/features/rooms/components/RegisterCurrentRoom'
import { SaveLayoutForm } from '@/features/rooms/components/saved-layouts/SaveLayoutForm'
import { SavedLayouts } from '@/features/rooms/components/saved-layouts/SavedLayouts'
import { ClearPlacedItems } from '@/features/plan/components/ClearPlacedItems'
import { PlacedItemsList } from '@/features/plan/components/PlacedItemsList'
import { RoomPlan } from '@/features/rooms/components/RoomPlan'
import { NearbyStores } from '@/features/stores/components/NearbyStores'
import { useDraftLayouts } from '@/features/plan/hooks/useDraftLayouts'
import { useRoomLayouts } from '@/features/rooms/hooks/useRoomLayouts'
import type { ItemCategory } from '@/features/catalog/model/catalog'
import { formatRoomLocation, resolveRoomLocation } from '@/features/locations/model/location'
import { formatArea } from '@/features/rooms/model/roomFormat'
import { COORDINATE_DECIMALS } from '@/features/locations/schema'

/**
 * US-03: one room's details, including the 2D plan. US-15: with its saved location.
 * US-04 / US-05: the header has the edit and delete actions.
 * US-09: the placed items, the plan and the catalog form a three-panel editor.
 * US-13b / US-14b: the layouts bar underneath saves the current plan and lists
 * the room's saved layouts.
 * US-17b: between them, "Where to buy" lists the stores that stock the placed items; its
 * "Set location" opens the edit dialog, so the dialog's open state lives here. The item selected
 * on the plan also narrows the panel to the stores that have it.
 * US-04b: `cities` feeds the location field of the edit dialog (null when they could not be
 * loaded). Tests that do not edit the location can leave it out.
 */
export function RoomDetails({
  room,
  catalogItems,
  category,
  layouts,
  cities = [],
}: {
  room: Room
  catalogItems: CatalogItem[]
  category: ItemCategory | undefined
  layouts: readonly LayoutWithItems[]
  cities?: City[] | null
}) {
  const summary = `${room.widthCm} × ${room.lengthCm} cm · ${formatArea(room)}`
  const label = formatRoomLocation(room)
  const location = resolveRoomLocation(room)
  const { itemsFor, removeItem, replaceItems } = useDraftLayouts()
  const placedItems = itemsFor(room.id)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  // Where focus goes after "Remove all", since that button is gone once the plan is empty.
  const placedItemsHeadingRef = useRef<HTMLHeadingElement>(null)
  // The saved layouts as shown on this page, so the list, the edit and the delete warnings agree.
  const { visible: savedLayouts, markSaved, markDeleted } = useRoomLayouts(layouts)
  const [editOpen, setEditOpen] = useState(false)

  return (
    <div className="grid gap-6">
      <RegisterCurrentRoom room={room} />

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid min-w-0 gap-1">
          <h1 className="text-2xl font-bold tracking-tight wrap-break-word text-foreground sm:text-3xl">
            {room.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {label !== null ? `${summary} · ${label}` : summary}
          </p>
          {location.kind === 'coordinates' ? (
            <p className="text-sm text-muted-foreground">
              {location.latitude.toFixed(COORDINATE_DECIMALS)},{' '}
              {location.longitude.toFixed(COORDINATE_DECIMALS)}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <EditRoom
            room={room}
            cities={cities}
            placedItems={placedItems}
            savedLayouts={savedLayouts}
            open={editOpen}
            onOpenChange={setEditOpen}
          />
          <DeleteRoom room={room} layoutCount={savedLayouts.length} />
        </div>
      </header>

      {/* Editor: placed items | plan | catalog. On small screens the plan comes first. */}
      <div className="grid gap-6 lg:h-[30rem] lg:grid-rows-[minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)_16rem] xl:h-[34rem] xl:grid-cols-[18rem_minmax(0,1fr)_18rem]">
        <section
          aria-labelledby="placed-items-heading"
          className="order-3 grid gap-3 rounded-lg border border-border bg-background p-4 lg:order-none lg:h-full lg:grid-rows-[auto_minmax(0,1fr)]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              ref={placedItemsHeadingRef}
              id="placed-items-heading"
              tabIndex={-1}
              className="text-sm font-semibold text-foreground focus:outline-none"
            >
              Placed items
            </h2>
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground">
                {placedItems.length === 1 ? '1 item' : `${placedItems.length} items`}
              </span>
              <ClearPlacedItems
                count={placedItems.length}
                onConfirm={() => {
                  replaceItems(room.id, [])
                  setSelectedId(null)
                }}
                focusAfterConfirm={placedItemsHeadingRef}
              />
            </div>
          </div>
          <div className="lg:min-h-0 lg:overflow-y-auto">
            <PlacedItemsList
              items={placedItems}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onRemove={(id) => removeItem(room.id, id)}
              budgetCents={room.budgetCents}
            />
          </div>
        </section>

        <section
          aria-labelledby="room-plan-heading"
          className="order-1 grid gap-2 lg:order-none lg:h-full lg:grid-rows-[auto_minmax(0,1fr)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="room-plan-heading" className="text-sm font-semibold text-foreground">
              2D plan
            </h2>
            <p className="text-xs text-muted-foreground">
              Drag to pan · Scroll to zoom
            </p>
          </div>
          <RoomPlan room={room} selectedId={selectedId} onSelect={setSelectedId} />
        </section>

        <RoomCatalog
          className="order-2 lg:order-none"
          room={room}
          items={catalogItems}
          category={category}
        />
      </div>

      {/* Where to buy: the stores that stock the items on the plan. */}
      <NearbyStores
        room={room}
        placedItems={placedItems}
        onSetLocation={() => setEditOpen(true)}
        selectedItemId={selectedId}
        onSelectItem={setSelectedId}
      />

      {/* Layouts: the current plan can be saved, and its saved versions live here. */}
      <div className="mt-6">
        <SavedLayouts
          room={room}
          roomId={room.id}
          layouts={savedLayouts}
          onLayoutGone={markDeleted}
        >
          <SaveLayoutForm
            roomId={room.id}
            items={placedItems}
            savedLayouts={savedLayouts}
            onSaved={markSaved}
          />
        </SavedLayouts>
      </div>
    </div>
  )
}
