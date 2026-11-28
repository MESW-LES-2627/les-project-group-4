import { RotateCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { PlacedItem } from '@/features/plan/model/layout'

/**
 * US-10: caption for the selected item. Rotation is performed inside the plan
 * by clicking the selected item again without moving, or from the button here
 * so the action also has a keyboard path.
 */
export function SelectedItemCaption({
  item,
  onRotate,
}: {
  item: PlacedItem
  onRotate?: (id: string) => void
}) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span>
        Selected: {item.name} · {item.widthCm} × {item.depthCm} cm ·{' '}
        {Math.round(item.rotationDeg)}° — click again to rotate
      </span>
      {onRotate ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onRotate(item.id)}
        >
          <RotateCw aria-hidden="true" />
          Rotate 90°
        </Button>
      ) : null}
    </span>
  )
}
