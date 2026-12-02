'use client'

import { Trash2, TriangleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/lib/utils'
import { budgetStatus, type BudgetStatus } from '@/features/plan/model/budget'
import { totalPriceCents, type PlacedItem } from '@/features/plan/model/layout'

const EMPTY_MESSAGE = 'No items placed in this room yet.'

/**
 * US-09: the items in the current layout, with the price each one adds. US-12: and their running total. US-10: each row can also select the item for rotation.
 * US-12b: with a room budget, a line under the total says how much is left or how much over.
 */
export function PlacedItemsList({
  items,
  selectedId,
  onSelect,
  onRemove,
  budgetCents,
}: {
  items: PlacedItem[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  /** US-09 AT-4: when given, every row gets a remove button. */
  onRemove?: (id: string) => void
  /** US-12b: the room's budget in whole cents; null or left out when it has none. */
  budgetCents?: number | null
}) {
  const budget = budgetStatus(totalPriceCents(items), budgetCents)

  // No items and no budget: exactly the US-12 empty state.
  if (items.length === 0 && budget.kind === 'none') {
    return <p className="text-sm text-muted-foreground">{EMPTY_MESSAGE}</p>
  }

  return (
    <div className="grid gap-2">
      {/* The budget line stays the second child in every case, so it remains the same
          live region when the first item is added or the last one removed. */}
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{EMPTY_MESSAGE}</p>
      ) : (
        <PlacedItemRows
          items={items}
          selectedId={selectedId}
          onSelect={onSelect}
          onRemove={onRemove}
        />
      )}
      {budget.kind === 'none' ? null : <BudgetLine budget={budget} />}
    </div>
  )
}

/** The item rows and the US-12 Total row, unchanged from before US-12b. */
function PlacedItemRows({
  items,
  selectedId,
  onSelect,
  onRemove,
}: {
  items: PlacedItem[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  onRemove?: (id: string) => void
}) {
  return (
    <>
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
    </>
  )
}

/**
 * US-12b AT-2: the budget and what is left of it, or by how much the total is over it. Over
 * budget is said in words and marked with an icon, not by colour alone, and the line is read
 * out when it changes.
 */
function BudgetLine({ budget }: { budget: Exclude<BudgetStatus, { kind: 'none' }> }) {
  const over = budget.kind === 'over'
  return (
    <p
      aria-live="polite"
      className={`flex items-center gap-1.5 px-3 text-sm ${
        over ? 'font-medium text-destructive' : 'text-muted-foreground'
      }`}
    >
      {over ? <TriangleAlert className="size-4 shrink-0" aria-hidden="true" /> : null}
      <span>
        Budget {formatPriceCents(budget.budgetCents)} ·{' '}
        {over
          ? `${formatPriceCents(budget.overCents)} over`
          : `${formatPriceCents(budget.leftCents)} left`}
      </span>
    </p>
  )
}
