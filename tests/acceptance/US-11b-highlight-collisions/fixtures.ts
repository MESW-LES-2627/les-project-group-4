import ReactThreeTestRenderer from '@react-three/test-renderer'
import { createElement } from 'react'
import type { LineBasicMaterial, LineLoop, Mesh, MeshBasicMaterial } from 'three'

import { Plan2DScene } from '@/features/plan/components/Plan2D'
import { itemStatuses } from '@/features/plan/model/itemStatus'
import type { PlacedItem } from '@/features/plan/model/layout'

import { room } from './items'

// US-11b scene tests: the R3F subtree Plan2D mounts (no WebGL needed), with the statuses
// Plan2D computes from the items it draws.

export { desk, room, rug, sofa, table } from './items'

function planScene(items: PlacedItem[], selectedId: string | null) {
  return createElement(Plan2DScene, {
    room,
    items,
    selectedId,
    statuses: itemStatuses(items, room),
  })
}

/** Mounts the plan scene with the statuses Plan2D gives it. */
export async function renderPlanScene(items: PlacedItem[], selectedId: string | null = null) {
  const renderer = await ReactThreeTestRenderer.create(planScene(items, selectedId))
  return Object.assign(renderer, {
    /** Draws the scene again with the items as they are now (after a move, for example). */
    redraw: (next: PlacedItem[], nextSelectedId: string | null = selectedId) =>
      renderer.update(planScene(next, nextSelectedId)),
  })
}

type Renderer = Awaited<ReturnType<typeof renderPlanScene>>

/** How the item's footprint is filled: colour as #rrggbb and opacity. */
export function fillOf(renderer: Renderer, id: string) {
  const mesh = renderer.scene.findByProps({ name: `placed-item-mesh-${id}` }).instance as Mesh
  const material = mesh.material as MeshBasicMaterial
  return { color: `#${material.color.getHexString()}`, opacity: material.opacity }
}

/** How the item's border is drawn: the material type, colour as #rrggbb. */
export function borderOf(renderer: Renderer, id: string) {
  const line = renderer.scene.findByProps({ name: `placed-item-outline-${id}` }).instance as LineLoop
  const material = line.material as LineBasicMaterial // or LineDashedMaterial, its subclass
  return { type: material.type, color: `#${material.color.getHexString()}` }
}
