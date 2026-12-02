import { render, screen } from '@testing-library/react'
import { vi } from 'vitest'

import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'
import type { Plan2DProps } from '@/features/plan/components/Plan2D'
import type { PlacedItem } from '@/features/plan/model/layout'
import { RoomPlan } from '@/features/rooms/components/RoomPlan'
import type { Room } from '@/features/rooms/types'

import { SeedDraft } from '../draft-state'

// US-11b component tests: the room plan in jsdom. The 2D canvas needs WebGL, so a stand-in
// takes its place and keeps the props RoomPlan gives it, so a test can move an item the way
// a drag on the plan does (onMoveItem).

export const plan: { props: Plan2DProps | null } = { props: null }

vi.mock('next/dynamic', () => ({
  default: () => (props: Plan2DProps) => {
    plan.props = props
    return <div data-testid="plan-2d" />
  },
}))

export const studio: Room = {
  id: 5,
  name: 'Studio',
  widthCm: 400,
  lengthCm: 300,
  city: null,
  latitude: null,
  longitude: null,
  budgetCents: null,
}

/** The room plan with `items` in its unsaved draft, as the room page shows it. */
export function renderRoomPlan(items: PlacedItem[]) {
  return render(
    <DraftLayoutsProvider>
      <SeedDraft drafts={{ [studio.id]: items }}>
        <RoomPlan room={studio} />
      </SeedDraft>
    </DraftLayoutsProvider>,
  )
}

/** The plan's caption, under the canvas. */
export function caption() {
  return screen.getByRole('figure').querySelector('figcaption')
}
