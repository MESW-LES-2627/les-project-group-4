'use client'

import type { FocusEvent, KeyboardEvent } from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useLeaveCommit } from '@/features/catalog/hooks/useLeaveCommit'
import {
  PRICE_INPUT_ERROR,
  parsePriceInput,
  parsePriceRange,
  priceSummary,
  rangeToSlider,
  sliderToFieldTexts,
  type PriceSpan,
} from '@/features/catalog/model/catalogFilters'

interface PriceRangeFilterProps {
  /** The catalog's cheapest and dearest item in euros; null (empty catalog) hides the slider. */
  span: PriceSpan | null
  minText: string
  maxText: string
  onTextsChange: (minText: string, maxText: string) => void
  /** Apply these texts: CatalogBrowser validates them and loads the list, or shows the error. */
  onCommit: (minText: string, maxText: string) => void
  error: { field: 'minPrice' | 'maxPrice'; message: string } | null
  /** The range in effect (last applied), shown while the fields do not form a valid range. */
  applied: { minPriceCents: number | undefined; maxPriceCents: number | undefined }
}

/**
 * US-08b: the price range filter. A two-thumb slider over the catalog's price span, with a
 * summary ("Any price", "From 300,00 €", "300,00 € – 600,00 €") and the exact minimum and
 * maximum fields below. The slider applies when it is released (or moved with the keyboard);
 * a field applies on Enter or when focus leaves the price filter (after the click that moved
 * the focus, see useLeaveCommit). There is no Apply button. Invalid text keeps the rule from
 * AT-4: the error is shown on that field (role="alert") and nothing is sent.
 */
export function PriceRangeFilter({
  span,
  minText,
  maxText,
  onTextsChange,
  onCommit,
  error,
  applied,
}: PriceRangeFilterProps) {
  // When leaving applies: not during a press, so a click below never misses (useLeaveCommit).
  const leave = useLeaveCommit(() => onCommit(minText, maxText))

  function commitOnLeave(event: FocusEvent<HTMLDivElement>) {
    // Moving between the two fields (or to a thumb) is still editing the same range: apply
    // only when focus leaves the price filter, so a half-typed range is not sent.
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    leave()
  }

  function commitOnEnter(event: KeyboardEvent<HTMLInputElement>) {
    // Two text fields and no submit button: the browser does not submit on Enter by itself.
    if (event.key === 'Enter') {
      event.preventDefault()
      onCommit(minText, maxText)
    }
  }

  // The summary and the thumbs follow what is typed or dragged while it is a valid range;
  // otherwise (bad text, minimum above maximum) they keep showing the range in effect.
  const typed = parsePriceRange(minText, maxText)
  const shown = typed.ok ? typed : applied
  const thumbs =
    span === null ? null : rangeToSlider(shown.minPriceCents, shown.maxPriceCents, span)
  // A typed minimum above the maximum (AT-4): Radix would swap the thumbs on the next move and
  // send a range nobody chose, so the slider waits until the fields are fixed.
  const minCents = parsePriceInput(minText) ?? undefined
  const maxCents = parsePriceInput(maxText) ?? undefined
  const inverted = minCents !== undefined && maxCents !== undefined && minCents > maxCents

  /**
   * The field texts after a slider move. Only the thumb that moved changes its field, so a
   * typed bound outside the span (e.g. 600 € when the dearest item is 499 €) is kept when the
   * other thumb is dragged.
   */
  function textsFromThumbs(low: number, high: number): [string, string] {
    if (span === null || thumbs === null) return [minText, maxText]
    const [lowText, highText] = sliderToFieldTexts(low, high, span)
    return [low === thumbs[0] ? minText : lowText, high === thumbs[1] ? maxText : highText]
  }

  return (
    <div className="grid gap-3" role="group" aria-labelledby="price-heading" onBlur={commitOnLeave}>
      <div className="flex items-baseline justify-between gap-2">
        <span id="price-heading" className="text-sm font-medium text-foreground">
          Price
        </span>
        <span aria-live="polite" className="text-sm text-muted-foreground">
          {priceSummary(shown.minPriceCents, shown.maxPriceCents)}
        </span>
      </div>

      {span !== null && thumbs !== null ? (
        <Slider
          min={span.minEuros}
          max={span.maxEuros}
          step={1}
          minStepsBetweenThumbs={0}
          value={thumbs}
          disabled={inverted}
          thumbLabels={['Minimum price', 'Maximum price']}
          onValueChange={([low, high]) => {
            const [nextMin, nextMax] = textsFromThumbs(low!, high!)
            onTextsChange(nextMin, nextMax)
          }}
          onValueCommit={([low, high]) => {
            const [nextMin, nextMax] = textsFromThumbs(low!, high!)
            onCommit(nextMin, nextMax)
          }}
        />
      ) : null}

      <div className="grid max-w-xs grid-cols-2 items-end gap-2">
        <div className="grid gap-1">
          <Label htmlFor="min-price">Minimum price (€)</Label>
          <Input
            id="min-price"
            inputMode="decimal"
            value={minText}
            onChange={(event) => onTextsChange(event.target.value, maxText)}
            onKeyDown={commitOnEnter}
            aria-invalid={error?.field === 'minPrice'}
            aria-describedby={error?.field === 'minPrice' ? 'price-error-message' : undefined}
            className="w-full"
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="max-price">Maximum price (€)</Label>
          <Input
            id="max-price"
            inputMode="decimal"
            value={maxText}
            onChange={(event) => onTextsChange(minText, event.target.value)}
            onKeyDown={commitOnEnter}
            aria-invalid={error?.field === 'maxPrice'}
            aria-describedby={error?.field === 'maxPrice' ? 'price-error-message' : undefined}
            className="w-full"
          />
        </div>
        {error !== null && (
          <p id="price-error" role="alert" className="col-span-2 text-sm text-destructive">
            {/* US-08c AT-4: the line spans both fields, so a format error names the field at
                fault (the range error already names both). The field's own description stays
                the message alone (aria-describedby). */}
            {error.message === PRICE_INPUT_ERROR && (
              <span className="font-medium">
                {error.field === 'minPrice' ? 'Minimum price' : 'Maximum price'}:{' '}
              </span>
            )}
            <span id="price-error-message">{error.message}</span>
          </p>
        )}
      </div>
    </div>
  )
}
