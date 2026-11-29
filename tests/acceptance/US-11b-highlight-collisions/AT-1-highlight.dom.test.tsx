import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ItemLabel } from '@/features/plan/components/ItemLabel'
import { itemStatuses, statusOf } from '@/features/plan/model/itemStatus'

import { desk, room, sofa, table } from './items'
import { caption, renderRoomPlan } from './plan-caption'

describe(
  'AT-1 — Highlight: two overlapping items are both drawn in red',
  { tags: ['acceptance', 'US-11b', 'AT-1'] },
  () => {
    it('names both overlapping items under the plan', async () => {
      renderRoomPlan([sofa, table, desk])

      expect(await screen.findByText('Overlapping: Sofa, Table.')).toHaveClass('text-destructive')
      expect(caption()).not.toHaveTextContent('Desk')
    })

    it('names three overlapping items and counts the rest, so the caption stays short', async () => {
      // Five copies of the sofa on the same spot: all of them overlap.
      const stack = ['A', 'B', 'C', 'D', 'E'].map((name) => ({ ...sofa, id: name, name }))
      renderRoomPlan(stack)

      expect(await screen.findByText('Overlapping: A, B, C and 2 more.')).toBeInTheDocument()
    })

    it('says "overlaps" in the red label of each overlapping item, not by colour alone', () => {
      const statuses = itemStatuses([sofa, table], room)
      render(
        <>
          <ItemLabel item={sofa} selected={false} status={statusOf(statuses, 'sofa')} />
          <ItemLabel item={table} selected status={statusOf(statuses, 'table')} />
        </>,
      )

      expect(screen.getByText('Sofa · overlaps')).toHaveClass('text-destructive')
      expect(screen.getByText('Table · 100 × 80 cm · overlaps')).toHaveClass('bg-destructive')
    })
  },
)
