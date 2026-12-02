import type { PlacedItem } from '@/features/plan/model/layout'

// US-11b: the room and items shared by the scene and component tests.

/** A 4 m × 3 m room. */
export const room = { widthCm: 400, lengthCm: 300 }

function placed(
  id: string,
  name: string,
  widthCm: number,
  depthCm: number,
  xCm: number,
  yCm: number,
): PlacedItem {
  return { id, catalogItemId: 1, name, widthCm, depthCm, priceCents: 10000, xCm, yCm, rotationDeg: 0 }
}

/** A 2 m sofa against the top wall, x 50..250. */
export const sofa = placed('sofa', 'Sofa', 200, 90, 150, 45)
/** A 1 m table whose left half is under the sofa, x 200..300: overlaps it. */
export const table = placed('table', 'Table', 100, 80, 250, 60)
/** A desk in the bottom-right corner, clear of everything. */
export const desk = placed('desk', 'Desk', 120, 60, 330, 260)
/** A rug half past the right wall (x 340..440 in a 400 cm room). */
export const rug = placed('rug', 'Rug', 100, 100, 390, 150)
