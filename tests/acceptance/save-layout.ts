import { screen } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'

import type { PlacedItem } from '@/features/plan/model/layout'
import type { LayoutDetails } from '@/features/rooms/types'

// Shared by the room page tests (US-04, US-05) that save a layout first: the 201 body of
// POST /api/rooms/[id]/layouts, and the steps a user takes in the layouts bar.

/** What the server answers when the plan `items` is saved as layout `id`, named `name`. */
export function savedLayout(
  roomId: number,
  id: number,
  name: string,
  items: readonly PlacedItem[],
): LayoutDetails {
  return {
    id,
    roomId,
    name,
    createdAt: '2026-11-28T10:00:00.000Z',
    updatedAt: '2026-11-28T10:00:00.000Z',
    items: items.map((item, index) => ({ ...item, id: index + 1 })),
  }
}

/** Saves the current plan under `name` from the room page's layouts bar. */
export async function saveLayoutOnPage(user: UserEvent, name: string) {
  await user.click(screen.getByRole('button', { name: 'Save layout' }))
  await user.type(screen.getByLabelText('Layout name'), name)
  await user.click(screen.getByRole('button', { name: 'Save' }))
}
