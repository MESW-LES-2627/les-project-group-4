import { render, screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { vi } from 'vitest'

import type { City } from '@/features/locations/types'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'
import { RoomDetails } from '@/features/rooms/components/RoomDetails'
import type { Room } from '@/features/rooms/types'

import { SeedDraft } from '../draft-state'

// US-04b component tests: the room page body in jsdom (same setup as US-04 and US-12b), with
// a router whose calls the tests can read and a fake PATCH /api/rooms/[id]. The browser stubs
// (secure context, geolocation) are the US-15 ones.

export const router = { refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }

vi.mock('next/navigation', () => ({ useRouter: () => router }))
// The 2D plan needs WebGL, which jsdom does not have (see US-03-view-room-details/fixtures.tsx).
vi.mock('@/features/rooms/components/RoomPlan', () => ({
  RoomPlan: () => <div data-testid="room-plan" />,
}))

export const porto: City = { id: 1, name: 'Porto', latitude: 41.1579, longitude: -8.6291 }
export const lisboa: City = { id: 2, name: 'Lisboa', latitude: 38.7223, longitude: -9.1393 }
export const cities = [lisboa, porto]

/** A room without a location. */
export const room: Room = {
  id: 3,
  name: 'Bedroom',
  widthCm: 300,
  lengthCm: 400,
  city: null,
  latitude: null,
  longitude: null,
  budgetCents: null,
}

/** Renders the room page body the way the app does, with the seeded cities. */
export function renderRoomDetails(current: Room = room) {
  const body = (next: Room) => (
    <DraftLayoutsProvider>
      <SeedDraft drafts={{ [next.id]: [] }}>
        <RoomDetails
          room={next}
          catalogItems={[]}
          category={undefined}
          layouts={[]}
          cities={cities}
        />
      </SeedDraft>
    </DraftLayoutsProvider>
  )
  const view = render(body(current))
  return { ...view, rerenderRoom: (next: Room) => view.rerender(body(next)) }
}

/** Replaces fetch with a fake PATCH /api/rooms/[id] that answers 200. */
export function stubUpdateRoomApi() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) =>
    Response.json({ ...room, ...JSON.parse(String(init?.body)) }, { status: 200 }),
  )
}

/** The JSON body of the n-th request the fake API received. */
export function sentBody(fetchMock: ReturnType<typeof stubUpdateRoomApi>, call = 0) {
  return JSON.parse(String(fetchMock.mock.calls[call]![1]?.body)) as Record<string, unknown>
}

/** Opens the edit dialog from the room header. */
export async function openEditForm(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'Edit room' }))
}

/** The location select of the edit form. */
export function locationField() {
  return screen.getByLabelText('Location (optional)')
}

/** Presses "Save changes". */
export async function save(user: UserEvent) {
  await user.click(screen.getByRole('button', { name: 'Save changes' }))
}

/** Replaces a field's value, as a user selecting it and typing would (as in US-04). */
export async function retype(user: UserEvent, label: RegExp, value: string) {
  const input = screen.getByLabelText(label)
  await user.clear(input)
  if (value !== '') await user.type(input, value)
}
