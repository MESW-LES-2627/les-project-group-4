import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ItemLabel } from '@/features/plan/components/ItemLabel'
import { itemStatuses, statusOf } from '@/features/plan/model/itemStatus'

import { desk, room, sofa } from './items'
import { caption, renderRoomPlan } from './plan-caption'

describe(
  'AT-2 — Normal colour: items that do not collide keep their normal colour',
  { tags: ['acceptance', 'US-11b', 'AT-2'] },
  () => {
    it('reports no problem under the plan when nothing overlaps', async () => {
      renderRoomPlan([sofa, desk])

      expect(await screen.findByText('Click an item to select it.')).toBeInTheDocument()
      expect(screen.getByText('No overlaps, all items inside the room.')).toBeInTheDocument()
      expect(caption()).not.toHaveTextContent(/items overlap|outside the room/)
      expect(caption()?.querySelector('.text-destructive')).toBeNull()
    })

    it('keeps the plain label of an item that does not collide', () => {
      const statuses = itemStatuses([sofa, desk], room)
      render(<ItemLabel item={desk} selected={false} status={statusOf(statuses, 'desk')} />)

      const label = screen.getByText('Desk')
      expect(label).toHaveClass('text-slate-700')
      expect(label).not.toHaveClass('text-destructive')
    })
  },
)
