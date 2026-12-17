import { act, render, screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { vi } from 'vitest'

import type { City } from '@/features/locations/types'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'
import type { PlacedItem } from '@/features/plan/model/layout'
import { RoomDetails } from '@/features/rooms/components/RoomDetails'
import type { NearbyStore, NearbyStoresResponse } from '@/features/stores/types'
import type { Room } from '@/features/rooms/types'

import { SeedDraft } from '../draft-state'

// US-17b component tests: the room page body in jsdom (same setup as US-04b), with the items
// on the plan seeded in the session draft and a fake GET /api/rooms/[id]/stores (US-17a).

export const router = { refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }

vi.mock('next/navigation', () => ({ useRouter: () => router }))
// The 2D plan needs WebGL, which jsdom does not have (see US-03-view-room-details/fixtures.tsx).
vi.mock('@/features/rooms/components/RoomPlan', () => ({
  RoomPlan: () => <div data-testid="room-plan" />,
}))

export const porto: City = { id: 1, name: 'Porto', latitude: 41.1579, longitude: -8.6291 }
export const lisboa: City = { id: 2, name: 'Lisboa', latitude: 38.7223, longitude: -9.1393 }

/** A room in Porto. */
export const room: Room = {
  id: 3,
  name: 'Living room',
  widthCm: 400,
  lengthCm: 300,
  city: porto,
  latitude: null,
  longitude: null,
  budgetCents: null,
}

/** The same room without a location. */
export const roomWithoutLocation: Room = { ...room, city: null }

function placed(id: string, catalogItemId: number, name: string, xCm: number): PlacedItem {
  return { id, catalogItemId, name, widthCm: 80, depthCm: 60, priceCents: 9900, xCm, yCm: 50, rotationDeg: 0 }
}

// Catalog items 4 and 9 are sold by one retailer, 7 by another (as in the US-17a fixtures).
export const sofa = placed('sofa-1', 4, 'Sofa', 60)
export const desk = placed('desk-1', 7, 'Desk', 160)
export const lamp = placed('lamp-1', 9, 'Lamp', 260)

const store = (
  id: number,
  name: string,
  city: string,
  distanceKm: number,
  itemIds: number[],
): NearbyStore => ({ id, name, address: `Rua ${id}`, city, distanceKm, itemIds })

// The API answer for sofa + desk + lamp from a room in Porto, nearest first (US-17a AT-2).
export const nordicPorto = store(1, 'Nordic Home Porto', 'Porto', 0.8, [4, 9])
export const modernaBraga = store(4, 'Casa Moderna Braga', 'Braga', 45.2, [7])
export const nordicLisboa = store(2, 'Nordic Home Lisboa', 'Lisboa', 274.1, [4, 9])

export const portoAnswer: NearbyStoresResponse = {
  location: { label: 'Porto' },
  stores: [nordicPorto, modernaBraga, nordicLisboa],
}

/** Renders the room page body the way the app does, with these items on the plan. */
export function renderRoomDetails(current: Room = room, placedItems: PlacedItem[] = [sofa, desk, lamp]) {
  const body = (next: Room, items: PlacedItem[]) => (
    <DraftLayoutsProvider>
      <SeedDraft drafts={{ [next.id]: items }}>
        <RoomDetails
          room={next}
          catalogItems={[]}
          category={undefined}
          layouts={[]}
          cities={[lisboa, porto]}
        />
      </SeedDraft>
    </DraftLayoutsProvider>
  )
  const view = render(body(current, placedItems))
  return {
    ...view,
    rerenderRoom: (next: Room, items: PlacedItem[] = placedItems) => view.rerender(body(next, items)),
  }
}

/** Replaces fetch with a fake GET /api/rooms/[id]/stores that answers 200 with `answer`. */
export function stubStoresApi(answer: NearbyStoresResponse = portoAnswer) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async () => Response.json(answer, { status: 200 }))
}

/** The "Where to buy" panel. */
export function storesPanel() {
  return screen.getByRole('region', { name: 'Where to buy' })
}

/** The store rows, once the list has loaded. */
export async function findStoreRows() {
  const list = await within(storesPanel()).findByRole('list', { name: 'Stores' })
  // Only the store rows, not the items listed inside an open row.
  return within(list)
    .getAllByRole('listitem')
    .filter((row) => row.parentElement === list)
}

/**
 * Lets more than the panel's debounce pass, inside act() so the page's own updates in that
 * time (the header links) are applied before the test goes on.
 */
export async function waitPastDebounce() {
  await act(() => new Promise((resolve) => setTimeout(resolve, 400)))
}

/** The "Has N of your items" line of a store row. */
export function itemCountOf(row: HTMLElement) {
  return within(row).getByText(/^Has \d+ of your items?$/).textContent
}

/**
 * The names of the placed items a store row has, each a button that selects it. Opens the
 * row's item list first ("Show items") when it is closed.
 */
export async function itemsOf(user: UserEvent, row: HTMLElement) {
  const show = within(row).queryByRole('button', { name: 'Show items' })
  if (show !== null) await user.click(show)
  return within(within(row).getByRole('list', { name: 'Items this store has' }))
    .getAllByRole('button')
    .map((button) => button.textContent)
}
