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
