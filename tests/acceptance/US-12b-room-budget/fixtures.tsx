import { render, screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { vi } from 'vitest'

import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'
import type { PlacedItem } from '@/features/plan/model/layout'
import { RoomDetails } from '@/features/rooms/components/RoomDetails'
import type { Room } from '@/features/rooms/types'

import { SeedDraft } from '../draft-state'

// US-12b component tests: the room page body in jsdom (same setup as US-03, US-04 and US-05),
// with a router whose calls the tests can read, and a fake PATCH /api/rooms/[id].

export const router = { refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }

vi.mock('next/navigation', () => ({ useRouter: () => router }))
// The 2D plan needs WebGL, which jsdom does not have (see US-03-view-room-details/fixtures.tsx).
vi.mock('@/features/rooms/components/RoomPlan', () => ({
  RoomPlan: () => <div data-testid="room-plan" />,
}))

/** A room without a budget yet. */
export const room: Room = {
  id: 3,
  name: 'Living room',
  widthCm: 400,
  lengthCm: 300,
  city: null,
  latitude: null,
  longitude: null,
  budgetCents: null,
}

function placed(id: string, name: string, priceCents: number, xCm: number): PlacedItem {
  return {
    id,
    catalogItemId: 1,
    name,
    widthCm: 50,
    depthCm: 50,
    priceCents,
    xCm,
    yCm: 25,
    rotationDeg: 0,
  }
}

/** 499,00 € + 29,00 € = 528,00 €, the same total as the US-12 tests. */
export const sofa = placed('sofa', 'Nordic 3-seat sofa', 49900, 25)
export const lamp = placed('lamp', 'Bedside lamp', 2900, 100)

/** Renders the room page body the way the app does: inside the session draft provider. */
export function renderRoomDetails(options: { room?: Room; placedItems?: PlacedItem[] } = {}) {
  const body = (current: Room) => (
    <DraftLayoutsProvider>
      <SeedDraft drafts={{ [room.id]: options.placedItems ?? [] }}>
        <RoomDetails room={current} catalogItems={[]} category={undefined} layouts={[]} />
      </SeedDraft>
    </DraftLayoutsProvider>
  )
  const view = render(body(options.room ?? room))
  return { ...view, rerenderRoom: (next: Room) => view.rerender(body(next)) }
}

/** Replaces fetch with a fake PATCH /api/rooms/[id] that answers with the room it was sent. */
export function stubUpdateRoomApi(current: Room = room) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) =>
    Response.json({ ...current, ...JSON.parse(String(init?.body)) }, { status: 200 }),
  )
}

/** The JSON body of the n-th fetch call. */
export function sentBody(fetchMock: ReturnType<typeof stubUpdateRoomApi>, call = 0): unknown {
  return JSON.parse(String(fetchMock.mock.calls[call]![1]?.body))
}

/** Opens the edit dialog from the room header. */
export async function openEditForm(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'Edit room' }))
}

/** The budget field of the edit form. */
export function budgetField() {
  return screen.getByLabelText('Budget in euros (optional)')
}

/** Replaces a field's value, as a user selecting it and typing would. */
export async function retype(user: UserEvent, field: HTMLElement, value: string) {
  await user.clear(field)
  if (value !== '') await user.type(field, value)
}

/** The budget line under the placed items, or null when there is none. */
export function budgetLine() {
  return screen.queryByText(/^Budget /)?.closest('p') ?? null
}
