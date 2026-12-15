'use client'

import { useState } from 'react'

import type { CatalogItem } from '@/features/catalog/types'
import { AddToLayoutButton } from '@/features/catalog/components/AddToLayoutButton'
import { CatalogList } from '@/features/catalog/components/CatalogList'
import { CategoryFilter } from '@/features/catalog/components/CategoryFilter'
import { NaturalLanguageFilter } from '@/features/catalog/components/NaturalLanguageFilter'
import { PriceRangeFilter } from '@/features/catalog/components/PriceRangeFilter'
import { Button } from '@/components/ui/button'
import {
  catalogHref,
  hasFilters,
  parsePriceRange,
  priceFieldText,
  tagLabel,
  toggleTag,
  type PriceSpan,
} from '@/features/catalog/model/catalogFilters'
import type { ListItemsQuery } from '@/features/catalog/schema'
import { useCatalogItems } from '@/features/catalog/hooks/useCatalogItems'

interface CatalogBrowserProps {
  initialQuery: ListItemsQuery
  initialItems: CatalogItem[]
  tagOptions: { style: string[]; room: string[] }
  /** US-08b: the catalog's price span for the slider (null for an empty catalog). */
  priceSpan?: PriceSpan | null
  /** US-08c AT-4: an invalid price range from the URL: its texts and the field at fault. */
  initialPriceTexts?: { minText: string; maxText: string }
  initialPriceError?: { field: 'minPrice' | 'maxPrice'; message: string } | null
}

/**
 * US-08: category links, price and tag filters over the catalog list. US-08b: the price is a
 * range (minimum and maximum, either may be empty). US-08c: the filters sit in a side panel,
 * tags are toggle chips and "Clear filters" is in the panel header. The server renders the
 * first list from the URL; each filter change updates the URL (replaceState, no server round
 * trip) and reloads the list from GET /api/items, keeping only the latest response.
 * US-16: a sentence box at the top of the panel sets the filters from a typed sentence.
 */
export function CatalogBrowser({
  initialQuery,
  initialItems,
  tagOptions,
  priceSpan = null,
  initialPriceTexts,
  initialPriceError = null,
}: CatalogBrowserProps) {
  // US-08c AT-4: a shared link with an invalid range shows what it asked for, with the error.
  const invalidUrlRange = initialPriceError !== null && initialPriceTexts !== undefined
  const [query, setQuery] = useState(initialQuery)
  // US-08b AT-5: the fields start from the URL, so a reload shows the range that is applied.
  const [minText, setMinText] = useState(
    invalidUrlRange ? initialPriceTexts.minText : priceFieldText(initialQuery.minPriceCents),
  )
  const [maxText, setMaxText] = useState(
    invalidUrlRange ? initialPriceTexts.maxText : priceFieldText(initialQuery.maxPriceCents),
  )
  const [priceError, setPriceError] = useState<{
    field: 'minPrice' | 'maxPrice'
    message: string
  } | null>(initialPriceError)
  const { items, isLoading, error, load } = useCatalogItems(initialItems)
  // US-16: a new key empties the sentence box when every filter is cleared.
  const [sentenceKey, setSentenceKey] = useState(0)

  function apply(next: ListItemsQuery) {
    setQuery(next)
    // Next.js syncs replaceState with useSearchParams; the page is not re-rendered on the server.
    window.history.replaceState(null, '', catalogHref(next))
    void load(next)
  }

  /** US-08b: the slider was released, or a field got Enter or lost focus. */
  function commitPrice(nextMin: string, nextMax: string) {
    // US-08b AT-4: an invalid bound or a minimum above the maximum shows the error and sends
    // no request.
    const range = parsePriceRange(nextMin, nextMax)
    if (!range.ok) {
      setPriceError({ field: range.field, message: range.message })
      return
    }
    setPriceError(null)
    // Leaving a field without changing the range sends nothing.
    const unchanged =
      range.minPriceCents === query.minPriceCents && range.maxPriceCents === query.maxPriceCents
    if (unchanged) return
    apply({ ...query, minPriceCents: range.minPriceCents, maxPriceCents: range.maxPriceCents })
  }

  // The category links carry a typed range that is valid but not applied yet: pressing a link
  // leaves the page without the leave-commit (useLeaveCommit), so the link must hold it.
  const typed = parsePriceRange(minText, maxText)
  const linkQuery = typed.ok
    ? { ...query, minPriceCents: typed.minPriceCents, maxPriceCents: typed.maxPriceCents }
    : query

  /**
   * US-16: the filters from a sentence replace the current ones ("the filters become", AT-1).
   * The price fields show the sentence's range, so the panel matches what is applied.
   */
  function applySentence(next: ListItemsQuery) {
    setMinText(priceFieldText(next.minPriceCents))
    setMaxText(priceFieldText(next.maxPriceCents))
    setPriceError(null)
    apply(next)
  }

  function clear() {
    setMinText('')
    setMaxText('')
    setPriceError(null)
    setSentenceKey((key) => key + 1)
    apply({})
  }

  return (
    // US-08c AT-1: filters in a card beside the results on large screens, above them below lg.
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
      <aside
        aria-labelledby="filters-heading"
        className="grid gap-5 rounded-lg border border-border bg-card p-4 lg:sticky lg:top-4"
      >
        <div className="flex min-h-8 items-center justify-between gap-2">
          <h2 id="filters-heading" className="text-sm font-semibold text-foreground">
            Filters
          </h2>
          {/* US-08c AT-3/AT-4: also offered for an invalid range, which is not applied. */}
          {(hasFilters(query) || priceError !== null) && (
            <Button type="button" variant="ghost" size="sm" onClick={clear}>
              Clear filters
            </Button>
          )}
        </div>

        <NaturalLanguageFilter key={sentenceKey} vocabulary={tagOptions} onApply={applySentence} />

        <div className="grid gap-2">
          <span className="text-sm font-medium text-foreground">Category</span>
          <CategoryFilter query={linkQuery} />
        </div>

        <PriceRangeFilter
          span={priceSpan}
          minText={minText}
          maxText={maxText}
          onTextsChange={(nextMin, nextMax) => {
            setMinText(nextMin)
            setMaxText(nextMax)
          }}
          onCommit={commitPrice}
          error={priceError}
          applied={{ minPriceCents: query.minPriceCents, maxPriceCents: query.maxPriceCents }}
        />

        <TagFilter
          legend="Style"
          tags={tagOptions.style}
          selected={query.style}
          onToggle={(tag) => apply({ ...query, style: toggleTag(query.style, tag) })}
        />
        <TagFilter
          legend="Room type"
          tags={tagOptions.room}
          selected={query.room}
          onToggle={(tag) => apply({ ...query, room: toggleTag(query.room, tag) })}
        />
      </aside>

      <div className="grid gap-4">
        {error !== null && (
          <p role="alert" className="text-sm text-destructive">
            {error}{' '}
            <button type="button" className="underline" onClick={() => void load(query)}>
              Try again
            </button>
          </p>
        )}
        <div aria-busy={isLoading}>
          <CatalogList
            items={items}
            category={query.category}
            filtered={hasFilters({ ...query, category: undefined })}
            onClearFilters={clear}
            renderAction={(item) => <AddToLayoutButton item={item} />}
          />
        </div>
      </div>
    </div>
  )
}

const CHIP_CLASS =
  'rounded-full border border-border px-3 py-1 text-sm transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background'

/**
 * US-08c AT-2: one toggle chip per tag of a facet (style or room type); several can be on
 * (OR within the facet, US-08). aria-pressed tells assistive technology which chips are on.
 */
function TagFilter({
  legend,
  tags,
  selected,
  onToggle,
}: {
  legend: string
  tags: string[]
  selected: string[] | undefined
  onToggle: (tag: string) => void
}) {
  const headingId = `tag-filter-${legend.toLowerCase().replaceAll(' ', '-')}`
  return (
    <div role="group" aria-labelledby={headingId} className="grid gap-2">
      <span id={headingId} className="text-sm font-medium text-foreground">
        {legend}
      </span>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={selected?.includes(tag) ?? false}
            onClick={() => onToggle(tag)}
            className={CHIP_CLASS}
          >
            {tagLabel(tag)}
          </button>
        ))}
      </div>
    </div>
  )
}
