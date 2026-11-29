import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ItemLabel } from '@/features/plan/components/ItemLabel'
import { itemStatuses, statusOf } from '@/features/plan/model/itemStatus'

import { desk, room, sofa, table } from './items'
import { renderRoomPlan } from './plan-caption'

describe(
  'AT-1 — Highlight: two overlapping items are both drawn in red',
  { tags: ['acceptance', 'US-11b', 'AT-1'] },
  () => {
    it('says under the plan how many items overlap, and names them in its tooltip', async () => {
      renderRoomPlan([sofa, table, desk])

      const line = await screen.findByText('2 items overlap.')
      expect(line).toHaveClass('text-destructive')
      expect(line).toHaveAttribute('title', 'Overlapping: Sofa, Table.')
    })

    it('keeps the line short however many items overlap', async () => {
      // Five copies of the sofa on the same spot: all of them overlap.
      const stack = ['A', 'B', 'C', 'D', 'E'].map((name) => ({ ...sofa, id: name, name }))
      renderRoomPlan(stack)

      expect(await screen.findByText('5 items overlap.')).toHaveAttribute(
        'title',
        'Overlapping: A, B, C, D, E.',
      )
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
