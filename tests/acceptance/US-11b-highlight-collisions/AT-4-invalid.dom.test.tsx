import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ItemLabel } from '@/features/plan/components/ItemLabel'
import { itemStatuses, statusOf } from '@/features/plan/model/itemStatus'

import { desk, room, rug } from './items'
import { caption, renderRoomPlan } from './plan-caption'

describe(
  'AT-4 — Invalid: an item placed outside the room is shown as invalid',
  { tags: ['acceptance', 'US-11b', 'AT-4'] },
  () => {
    it('names the item that is outside the room under the plan', async () => {
      renderRoomPlan([rug, desk])

      expect(await screen.findByText('Outside the room: Rug.')).toHaveClass('text-destructive')
      expect(caption()).not.toHaveTextContent('Overlapping')
    })

    it('says "outside" in the label of that item', () => {
      const statuses = itemStatuses([rug], room)
      render(<ItemLabel item={rug} selected={false} status={statusOf(statuses, 'rug')} />)

      expect(screen.getByText('Rug · outside')).toHaveClass('text-destructive')
    })

    it('lists both problems when an item outside the room also overlaps another', async () => {
      // A second rug in the same spot: both overlap, and both are past the right wall.
      renderRoomPlan([rug, { ...rug, id: 'rug-2', name: 'Mat' }])

      expect(await screen.findByText('Overlapping: Rug, Mat. Outside the room: Rug, Mat.'))
        .toBeInTheDocument()
    })
  },
)
