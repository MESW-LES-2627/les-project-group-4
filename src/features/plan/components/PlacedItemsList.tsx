'use client'

import { Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/lib/utils'
import { totalPriceCents, type PlacedItem } from '@/features/plan/model/layout'

/** US-09: the items in the current layout, with the price each one adds. US-12: and their running total. US-10: each row can also select the item for rotation. */
export function PlacedItemsList({
  items,
  selectedId,
  onSelect,
  onRemove,
}: {
  items: PlacedItem[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  /** US-09 AT-4: when given, every row gets a remove button. */
  onRemove?: (id: string) => void
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No items placed in this room yet.</p>
  }

  return (
    <div className="grid gap-2">
      <ul aria-label="Placed items" className="grid gap-1.5">
        {items.map((item) => {
          const selected = item.id === selectedId
          return (
            <li
              key={item.id}
              className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${
                selected
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-background'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect?.(item.id)}
                aria-pressed={selected}
                className="grid min-w-0 flex-1 gap-0.5 text-left"
              >
                <span className="truncate font-medium text-foreground">{item.name}</span>
                <span className="text-xs text-muted-foreground">
                  {item.widthCm} × {item.depthCm} cm
                </span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  {formatPriceCents(item.priceCents)}
                </span>
                {onRemove ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${item.name}`}
                    title={`Remove ${item.name}`}
                    onClick={() => onRemove(item.id)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>

      {/* US-12 AT-1..AT-4: the sum of the stored prices, in euros; read out when it changes. */}
      <p
        aria-live="polite"
        className="flex items-center justify-between gap-3 border-t border-border px-3 pt-2 text-sm"
      >
        <span className="font-medium text-foreground">Total</span>
        <span className="font-semibold text-foreground">
          {formatPriceCents(totalPriceCents(items))}
        </span>
      </p>
    </div>
  )
}
