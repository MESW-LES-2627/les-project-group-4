import { describe, expect, it } from 'vitest'

import {
  ITEM_BORDER_OPACITY,
  ITEM_COLOR,
  ITEM_FILL_OPACITY,
  SELECTED_ITEM_COLOR,
} from '@/features/plan/components/scene/PlacedItem'

import { borderOf, desk, fillOf, renderPlanScene, sofa } from './fixtures'

describe(
  'AT-2 — Normal colour: items that do not collide keep their normal colour',
  { tags: ['acceptance', 'US-11b', 'AT-2'] },
  () => {
    it('draws items that are apart and inside the room in the normal colour', async () => {
      const renderer = await renderPlanScene([sofa, desk])

      for (const id of ['sofa', 'desk']) {
        expect(fillOf(renderer, id)).toEqual({ color: ITEM_COLOR, opacity: ITEM_FILL_OPACITY })
        expect(borderOf(renderer, id)).toEqual({ type: 'LineBasicMaterial', color: ITEM_COLOR })
      }

      await renderer.unmount()
    })

    it('keeps the normal selected colour on a selected item that does not collide', async () => {
      const renderer = await renderPlanScene([sofa, desk], 'desk')

      expect(fillOf(renderer, 'desk')).toEqual({ color: SELECTED_ITEM_COLOR, opacity: 1 })
      expect(fillOf(renderer, 'sofa')).toEqual({ color: ITEM_COLOR, opacity: ITEM_FILL_OPACITY })

      await renderer.unmount()
    })

    it('keeps the faint border of a normal item', async () => {
      const renderer = await renderPlanScene([desk])
      const outline = renderer.scene.findByProps({ name: 'placed-item-outline-desk' }).instance
      const material = (outline as unknown as { material: { opacity: number } }).material

      expect(material.opacity).toBe(ITEM_BORDER_OPACITY)

      await renderer.unmount()
    })
  },
)
