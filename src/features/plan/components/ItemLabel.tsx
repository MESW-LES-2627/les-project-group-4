import { isInvalid, statusText, VALID_STATUS, type ItemStatus } from '@/features/plan/model/itemStatus'
import type { PlacedItem } from '@/features/plan/model/layout'

import { itemLabelText } from '@/features/plan/model/label'

const BASE_CLASS =
  'whitespace-nowrap rounded border px-1.5 py-0.5 text-[10px] font-medium shadow-sm'

/**
 * One item's label. Positioning is handled by the ItemLabels overlay, so this
 * stays a plain span instead of drei's Html (which only renders the last of
 * several instances). US-11b: a colliding or out-of-bounds item is red and its
 * label says what is wrong, so the problem is not shown by colour alone.
 */
export function ItemLabel({
  item,
  selected,
  status = VALID_STATUS,
}: {
  item: PlacedItem
  selected: boolean
  status?: ItemStatus
}) {
  const problem = statusText(status)
  const tone = isInvalid(status)
    ? selected
      ? 'border-destructive bg-destructive text-white'
      : 'border-destructive bg-white/95 text-destructive'
    : selected
      ? 'border-brand bg-brand text-brand-ink'
      : 'border-slate-300 bg-white/95 text-slate-700'

  const text = itemLabelText(item, selected)
  return <span className={`${BASE_CLASS} ${tone}`}>{problem ? `${text} · ${problem}` : text}</span>
}
