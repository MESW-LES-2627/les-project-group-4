import { act, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { itemStatuses } from '@/features/plan/model/itemStatus'

import { desk, room, sofa, table } from './items'
import { caption, plan, renderRoomPlan } from './plan-caption'

describe(
  'AT-3 — Resolve: moving overlapping items apart clears the red highlight',
  { tags: ['acceptance', 'US-11b', 'AT-3'] },
  () => {
    it('clears the overlap warning once a drag moves the items apart', async () => {
      renderRoomPlan([sofa, table, desk])
      await screen.findByText('2 items overlap.')

      // Drop the table below the sofa, clear of the desk, the way a drag on the plan ends.
      act(() => plan.props?.onMoveItem?.('table', { xCm: 150, yCm: 200, rotationDeg: 0 }))

      expect(caption()).not.toHaveTextContent('overlap.')
      expect(plan.props?.items?.find((item) => item.id === 'table')).toMatchObject({
        xCm: 150,
        yCm: 200,
      })
    })

    it('warns again when an item is dragged back onto another', async () => {
      renderRoomPlan([sofa, { ...table, xCm: 150, yCm: 200 }])
      await screen.findByText('Click an item to select it.')
      expect(caption()).not.toHaveTextContent('overlap.')

      act(() => plan.props?.onMoveItem?.('table', { xCm: 250, yCm: 60, rotationDeg: 0 }))

      expect(screen.getByText('2 items overlap.')).toBeInTheDocument()
    })

    // The plan draws the dragged item where the pointer is, but the draft only changes on
    // drop: while the drag is in progress the caption reads what the plan reports.
    it('follows a drag in progress, before the item is dropped', async () => {
      const apart = { ...table, xCm: 150, yCm: 200 }
      renderRoomPlan([sofa, apart])
      await screen.findByText('Click an item to select it.')

      // The table is held over the sofa: the plan reports the statuses it is drawing.
      const held = [sofa, { ...apart, xCm: 250, yCm: 60 }]
      act(() => plan.props?.onDragStatuses?.(itemStatuses(held, room)))
      expect(screen.getByText('2 items overlap.')).toBeInTheDocument()

      // Released back where it was (or cancelled): the caption reads the draft again.
      act(() => plan.props?.onDragStatuses?.(null))
      expect(caption()).not.toHaveTextContent('overlap.')
      expect(caption()).toHaveTextContent('No overlaps, all items inside the room.')
    })
  },
)
