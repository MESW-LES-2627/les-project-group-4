import { describe, expect, it } from 'vitest'

import {
  INVALID_ITEM_COLOR,
  INVALID_ITEM_FILL_OPACITY,
} from '@/features/plan/components/scene/PlacedItem'

import { borderOf, desk, fillOf, renderPlanScene, sofa, table } from './fixtures'

describe(
  'AT-1 — Highlight: two overlapping items are both drawn in red',
  { tags: ['acceptance', 'US-11b', 'AT-1'] },
  () => {
    it('fills and outlines both overlapping items in red', async () => {
      const renderer = await renderPlanScene([sofa, table])

      for (const id of ['sofa', 'table']) {
        expect(fillOf(renderer, id)).toEqual({
          color: INVALID_ITEM_COLOR,
          opacity: INVALID_ITEM_FILL_OPACITY,
        })
        expect(borderOf(renderer, id).color).toBe(INVALID_ITEM_COLOR)
      }

      await renderer.unmount()
    })

    it('only turns red the items that overlap, not the rest of the room', async () => {
      const renderer = await renderPlanScene([sofa, table, desk])

      expect(fillOf(renderer, 'sofa').color).toBe(INVALID_ITEM_COLOR)
      expect(fillOf(renderer, 'table').color).toBe(INVALID_ITEM_COLOR)
      expect(fillOf(renderer, 'desk').color).not.toBe(INVALID_ITEM_COLOR)

      await renderer.unmount()
    })

    it('keeps an overlapping item red while it is selected', async () => {
      const renderer = await renderPlanScene([sofa, table], 'sofa')

      expect(fillOf(renderer, 'sofa')).toEqual({ color: INVALID_ITEM_COLOR, opacity: 1 })

      await renderer.unmount()
    })
  },
)
