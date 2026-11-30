'use client'

import { useState } from 'react'

import type { CatalogItem } from '@/features/catalog/types'
import { AddToLayoutButton } from '@/features/catalog/components/AddToLayoutButton'
import { CatalogList } from '@/features/catalog/components/CatalogList'
import { CategoryFilter } from '@/features/catalog/components/CategoryFilter'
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
}

/**
 * US-08: category links, price and tag filters over the catalog list. US-08b: the price is a
 * range (minimum and maximum, either may be empty). The server renders the first list from
 * the URL; each filter change updates the URL (replaceState, no server round trip) and reloads
 * the list from GET /api/items, keeping only the latest response.
 */
export function CatalogBrowser({
  initialQuery,
  initialItems,
  tagOptions,
  priceSpan = null,
}: CatalogBrowserProps) {
  const [query, setQuery] = useState(initialQuery)
  // US-08b AT-5: the fields start from the URL, so a reload shows the range that is applied.
  const [minText, setMinText] = useState(priceFieldText(initialQuery.minPriceCents))
  const [maxText, setMaxText] = useState(priceFieldText(initialQuery.maxPriceCents))
  const [priceError, setPriceError] = useState<{
    field: 'minPrice' | 'maxPrice'
    message: string
  } | null>(null)
  const { items, isLoading, error, load } = useCatalogItems(initialItems)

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

  function clear() {
    setMinText('')
    setMaxText('')
    setPriceError(null)
    apply({})
  }

  return (
    <div className="grid gap-6">
      <CategoryFilter query={linkQuery} />

      <div className="grid gap-4 rounded-lg border border-border p-4">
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

        {hasFilters(query) && (
          <Button type="button" variant="ghost" className="justify-self-start" onClick={clear}>
            Clear filters
          </Button>
        )}
      </div>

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
  )
}

/** US-08: one checkbox per tag of a facet (style or room type); several can be selected (OR). */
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
  return (
    <fieldset className="grid gap-2">
      <legend className="text-sm font-medium text-foreground">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {tags.map((tag) => (
          <label key={tag} className="flex items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              checked={selected?.includes(tag) ?? false}
              onChange={() => onToggle(tag)}
            />
            {tagLabel(tag)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
