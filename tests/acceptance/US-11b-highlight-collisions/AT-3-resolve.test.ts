import { describe, expect, it } from 'vitest'

import { dragPlacement } from '@/features/plan/model/manipulation'
import {
  INVALID_ITEM_COLOR,
  ITEM_COLOR,
} from '@/features/plan/components/scene/PlacedItem'

import { fillOf, renderPlanScene, room, sofa, table } from './fixtures'

describe(
  'AT-3 — Resolve: moving overlapping items apart clears the red highlight',
  { tags: ['acceptance', 'US-11b', 'AT-3'] },
  () => {
    it('draws both items normally again once they no longer overlap', async () => {
      const renderer = await renderPlanScene([sofa, table])
      expect(fillOf(renderer, 'table').color).toBe(INVALID_ITEM_COLOR)

      // Drag the table by its centre to 1.4 m lower, below the sofa, as a drag on the plan does.
      const moved = { ...table, ...dragPlacement(table, table, { x: 250, y: 200 }, { x: 0, y: 0 }, room) }
      await renderer.redraw([sofa, moved])

      expect(fillOf(renderer, 'sofa').color).toBe(ITEM_COLOR)
      expect(fillOf(renderer, 'table').color).toBe(ITEM_COLOR)

      await renderer.unmount()
    })

    it('turns the items red again when they are moved back on top of each other', async () => {
      const apart = { ...table, yCm: 200 }
      const renderer = await renderPlanScene([sofa, apart])
      expect(fillOf(renderer, 'table').color).toBe(ITEM_COLOR)

      await renderer.redraw([sofa, table])

      expect(fillOf(renderer, 'sofa').color).toBe(INVALID_ITEM_COLOR)
      expect(fillOf(renderer, 'table').color).toBe(INVALID_ITEM_COLOR)

      await renderer.unmount()
    })

    it('clears the highlight when one of the two items is removed', async () => {
      const renderer = await renderPlanScene([sofa, table])

      await renderer.redraw([sofa])

      expect(fillOf(renderer, 'sofa').color).toBe(ITEM_COLOR)

      await renderer.unmount()
    })
  },
)
