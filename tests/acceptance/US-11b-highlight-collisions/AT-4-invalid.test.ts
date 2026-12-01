import { describe, expect, it } from 'vitest'

import {
  INVALID_ITEM_COLOR,
  ITEM_COLOR,
} from '@/features/plan/components/scene/PlacedItem'

import { borderOf, desk, fillOf, renderPlanScene, rug } from './fixtures'

describe(
  'AT-4 — Invalid: an item placed outside the room is shown as invalid',
  { tags: ['acceptance', 'US-11b', 'AT-4'] },
  () => {
    it('draws an item past the wall in red with a dashed border', async () => {
      const renderer = await renderPlanScene([rug, desk])

      expect(fillOf(renderer, 'rug').color).toBe(INVALID_ITEM_COLOR)
      expect(borderOf(renderer, 'rug')).toEqual({
        type: 'LineDashedMaterial',
        color: INVALID_ITEM_COLOR,
      })

      // The item inside the room is not affected.
      expect(fillOf(renderer, 'desk').color).toBe(ITEM_COLOR)
      expect(borderOf(renderer, 'desk').type).toBe('LineBasicMaterial')

      await renderer.unmount()
    })

    it('gives the outside item a border that can be dashed (line distances computed)', async () => {
      const renderer = await renderPlanScene([rug])
      const outline = renderer.scene.findByProps({ name: 'placed-item-outline-rug' }).instance
      const geometry = (outline as unknown as { geometry: { getAttribute: (n: string) => unknown } })
        .geometry

      expect(geometry.getAttribute('lineDistance')).toBeDefined()

      await renderer.unmount()
    })

    it('draws the item normally again once it is back inside the room', async () => {
      const renderer = await renderPlanScene([rug])

      await renderer.redraw([{ ...rug, xCm: 300 }])

      expect(fillOf(renderer, 'rug').color).toBe(ITEM_COLOR)
      expect(borderOf(renderer, 'rug').type).toBe('LineBasicMaterial')

      await renderer.unmount()
    })
  },
)
