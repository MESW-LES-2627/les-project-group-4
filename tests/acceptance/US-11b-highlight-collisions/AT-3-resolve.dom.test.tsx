import { act, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { desk, sofa, table } from './items'
import { caption, plan, renderRoomPlan } from './plan-caption'

describe(
  'AT-3 — Resolve: moving overlapping items apart clears the red highlight',
  { tags: ['acceptance', 'US-11b', 'AT-3'] },
  () => {
    it('clears the overlap warning once a drag moves the items apart', async () => {
      renderRoomPlan([sofa, table, desk])
      await screen.findByText('Overlapping: Sofa, Table.')

      // Drop the table below the sofa, clear of the desk, the way a drag on the plan ends.
      act(() => plan.props?.onMoveItem?.('table', { xCm: 150, yCm: 200, rotationDeg: 0 }))

      expect(caption()).not.toHaveTextContent('Overlapping')
      expect(plan.props?.items?.find((item) => item.id === 'table')).toMatchObject({
        xCm: 150,
        yCm: 200,
      })
    })

    it('warns again when an item is dragged back onto another', async () => {
      renderRoomPlan([sofa, { ...table, xCm: 150, yCm: 200 }])
      await screen.findByText('Click an item to select it.')
      expect(caption()).not.toHaveTextContent('Overlapping')

      act(() => plan.props?.onMoveItem?.('table', { xCm: 250, yCm: 60, rotationDeg: 0 }))

      expect(screen.getByText('Overlapping: Sofa, Table.')).toBeInTheDocument()
    })
  },
)
