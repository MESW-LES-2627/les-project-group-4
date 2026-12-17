'use client'

import { useState, type ReactNode } from 'react'
import { ChevronDown, LoaderCircle, MapPin, RotateCw, Store, TriangleAlert } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CURRENT_LOCATION_LABEL } from '@/features/locations/model/location'
import type { LocatedRoom } from '@/features/locations/types'

import { useNearbyStores } from '../hooks/useNearbyStores'
import {
  formatDistance,
  storeItems,
  storesWithItem,
  type PlacedItemName,
  type StoreItem,
} from '../model/format'
import type { NearbyStoresResponse } from '../types'

interface NearbyStoresProps {
  room: LocatedRoom & { id: number }
  /** The items placed on the room's plan: the panel lists the stores that have them. */
  placedItems: readonly PlacedItemName[]
  /** Opens the place where the room's location is set (the Edit room dialog, US-04b). */
  onSetLocation: () => void
  /** The placed item selected on the plan or in the list: only the stores that have it are shown. */
  selectedItemId?: string | null
  /** Selects a placed item (null shows every store again). Shared with the plan's selection. */
  onSelectItem?: (id: string | null) => void
}

/**
 * US-17b: "Where to buy", the stores that stock the items on the plan, nearest first (AT-1,
 * AT-2). The stores are seeded sample data and say so (AT-4); the panel shows no stock,
 * price, map or route (AT-5). Without items or a location it says what is missing (AT-3, AT-6).
 * Selecting an item (on the plan, in the list or by its name in a store row) narrows the list
 * to the stores that have it, from the answer already loaded.
 */
export function NearbyStores({
  room,
  placedItems,
  onSetLocation,
  selectedItemId = null,
  onSelectItem = () => {},
}: NearbyStoresProps) {
  const { state, retry } = useNearbyStores(room, placedItems)
  const list =
    state.kind === 'ready' ? state.data : state.kind === 'loading' ? state.previous : null

  return (
    <section
      aria-labelledby="nearby-stores-heading"
      aria-busy={state.kind === 'loading'}
      className="grid gap-3 rounded-lg border border-border bg-background p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="nearby-stores-heading" className="text-sm font-semibold text-foreground">
          Where to buy
        </h2>
        {list !== null && list.stores.length > 0 ? (
          <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            Sample data
          </span>
        ) : null}
      </div>

      {state.kind === 'no-items' ? (
        <Message>Add items to the plan to see stores.</Message>
      ) : null}

      {state.kind === 'no-location' ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Message>Set a location for this room to see nearby stores.</Message>
          <Button type="button" variant="outline" size="sm" onClick={onSetLocation}>
            <MapPin aria-hidden="true" />
            Set location
          </Button>
        </div>
      ) : null}

      {state.kind === 'loading' && list === null ? (
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
          Looking for stores…
        </p>
      ) : null}

      {state.kind === 'error' ? (
        <div className="grid gap-2">
          <Alert variant="destructive">
            <TriangleAlert aria-hidden="true" />
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
          <div>
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              <RotateCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {list !== null ? (
        <StoreList
          data={list}
          placedItems={placedItems}
          selected={placedItems.find((item) => item.id === selectedItemId) ?? null}
          onSelectItem={onSelectItem}
        />
      ) : null}
    </section>
  )
}

/** "Nearest to Porto first", but "Nearest to the room's location first" for GPS coordinates. */
function nearestTo(label: string): string {
  return label === CURRENT_LOCATION_LABEL ? "the room's location" : label
}

function Message({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>
}

function StoreList({
  data,
  placedItems,
  selected,
  onSelectItem,
}: {
  data: NearbyStoresResponse
  placedItems: readonly PlacedItemName[]
  selected: PlacedItemName | null
  onSelectItem: (id: string | null) => void
}) {
  const stores = storesWithItem(data.stores, selected?.catalogItemId ?? null)
  // The stores whose item list is open (a store can have many of the placed items).
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set())
  const toggle = (storeId: number) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (!next.delete(storeId)) next.add(storeId)
      return next
    })

  if (data.stores.length === 0) {
    return <Message>No store sells these items.</Message>
  }

  return (
    <div className="grid gap-2">
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {selected !== null ? (
            <>
              Stores for <span className="font-medium text-foreground">{selected.name}</span>
              {' · '}
            </>
          ) : null}
          {data.location !== null ? `Nearest to ${nearestTo(data.location.label)} first.` : null}
        </p>
        {selected !== null ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => onSelectItem(null)}>
            Show all
          </Button>
        ) : null}
      </div>
      {stores.length === 0 && selected !== null ? (
        <Message>No store sells {selected.name}.</Message>
      ) : (
        <ul aria-label="Stores" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {stores.map((store) => {
            const items = storeItems(store, placedItems)
            return (
              <li
                key={store.id}
                className="flex items-start justify-between gap-3 rounded-md bg-card p-3 ring-1 ring-foreground/10"
              >
                <div className="grid min-w-0 gap-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Store aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="wrap-break-word">{store.name}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {store.address}, {store.city}
                  </span>
                  {items.length > 0 ? (
                    <StoreItems
                      items={items}
                      selected={selected}
                      expanded={selected !== null || expanded.has(store.id)}
                      onToggle={() => toggle(store.id)}
                      onSelectItem={onSelectItem}
                    />
                  ) : null}
                </div>
                <span className="shrink-0 text-sm font-medium text-foreground tabular-nums">
                  {formatDistance(store.distanceKm)}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/**
 * The placed items a store has. Unfiltered, a row only says how many, with a toggle that shows
 * their names; filtered by an item, the names are shown. Each name selects that item.
 */
function StoreItems({
  items,
  selected,
  expanded,
  onToggle,
  onSelectItem,
}: {
  items: readonly StoreItem[]
  selected: PlacedItemName | null
  expanded: boolean
  onToggle: () => void
  onSelectItem: (id: string | null) => void
}) {
  return (
    <div className="grid gap-1 text-xs">
      {selected === null ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-foreground">
            {items.length === 1 ? 'Has 1 of your items' : `Has ${items.length} of your items`}
          </span>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={onToggle}
            className="inline-flex items-center gap-0.5 rounded text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {expanded ? 'Hide items' : 'Show items'}
            <ChevronDown
              aria-hidden="true"
              className={expanded ? 'size-3 rotate-180 transition-transform' : 'size-3 transition-transform'}
            />
          </button>
        </div>
      ) : null}
      {expanded ? (
        <ul aria-label="Items this store has" className="flex flex-wrap gap-1">
          {items.map((item) => {
            const isSelected = item.catalogItemId === selected?.catalogItemId
            return (
              <li key={item.catalogItemId}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectItem(isSelected ? null : item.placedId)}
                  className={
                    isSelected
                      ? 'rounded-full bg-brand px-2 py-0.5 text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
                      : 'rounded-full bg-muted px-2 py-0.5 text-foreground hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
                  }
                >
                  {item.name}
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
