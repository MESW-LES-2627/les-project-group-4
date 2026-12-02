// @vitest-environment jsdom

import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, type ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useDraftLayouts } from '@/features/plan/hooks/useDraftLayouts'
import type { PlacedItem } from '@/features/plan/model/layout'
import { RoomDetails } from '@/features/rooms/components/RoomDetails'
import type { Room } from '@/features/rooms/types'

import { DraftLayoutsProvider } from './DraftLayoutsProvider'

// "Remove all" as the room page wires it (RoomDetails), so the tests cover the button, the
// draft state it empties and where focus goes after.
// The file-level jsdom environment does not load vitest.setup.dom.ts.
afterEach(cleanup)

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }),
}))
// The 2D plan needs WebGL, which jsdom does not have.
vi.mock('@/features/rooms/components/RoomPlan', () => ({
  RoomPlan: () => <div data-testid="room-plan" />,
}))

const room: Room = {
  id: 7,
  name: 'Bedroom',
  widthCm: 400,
  lengthCm: 300,
  city: null,
  latitude: null,
  longitude: null,
  budgetCents: null,
}

function placed(id: string): PlacedItem {
  return {
    id,
    catalogItemId: 1,
    name: `Item ${id}`,
    widthCm: 50,
    depthCm: 50,
    priceCents: 1000,
    xCm: 100,
    yCm: 100,
    rotationDeg: 0,
  }
}

/** Puts the items in the room's unsaved plan, as adding them in the app does. */
function Seed({ items, children }: { items: PlacedItem[]; children: ReactNode }) {
  const { replaceItems } = useDraftLayouts()
  useEffect(() => replaceItems(room.id, items), [items, replaceItems])
  return children
}

function renderRoom(items: PlacedItem[]) {
  render(
    <DraftLayoutsProvider>
      <Seed items={items}>
        <RoomDetails room={room} catalogItems={[]} category={undefined} layouts={[]} />
      </Seed>
    </DraftLayoutsProvider>,
  )
}

/** The Placed items panel, where the button and the list are. */
function placedItems() {
  return within(screen.getByRole('region', { name: 'Placed items' }))
}

describe('Remove all (ClearPlacedItems in RoomDetails)', () => {
  it('empties the plan after the confirmation and moves focus to the Placed items heading', async () => {
    const user = userEvent.setup()
    renderRoom([placed('a'), placed('b'), placed('c')])

    await user.click(placedItems().getByRole('button', { name: 'Remove all' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Remove all 3 items from the plan?' })
    // The dialog's own button has the same name as the trigger.
    await user.click(within(dialog).getByRole('button', { name: 'Remove all' }))

    expect(placedItems().getByText('0 items')).toBeTruthy()
    expect(placedItems().getByText('No items placed in this room yet.')).toBeTruthy()
    expect(screen.queryByRole('alertdialog')).toBeNull()
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Placed items' })),
    )
  })

  it('keeps every item when the dialog is cancelled, and gives focus back to the button', async () => {
    const user = userEvent.setup()
    renderRoom([placed('a'), placed('b')])

    const button = placedItems().getByRole('button', { name: 'Remove all' })
    await user.click(button)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(placedItems().getByText('2 items')).toBeTruthy()
    await waitFor(() => expect(document.activeElement).toBe(button))
  })

  it('says "the item" when there is only one', async () => {
    const user = userEvent.setup()
    renderRoom([placed('a')])

    await user.click(placedItems().getByRole('button', { name: 'Remove all' }))

    expect(screen.getByRole('alertdialog', { name: 'Remove the item from the plan?' })).toBeTruthy()
  })

  it('is not shown when the plan is empty', () => {
    renderRoom([])

    expect(placedItems().queryByRole('button', { name: 'Remove all' })).toBeNull()
  })
})
