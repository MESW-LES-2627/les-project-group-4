// US-08: catalog filter helpers shared by the page, the filter UI and the API client.
// Pure functions (no React, no fetch), so the acceptance tests can call them directly.

import { listItemsQuerySchema, readListItemsQuery } from '@/features/catalog/schema'
import type { ListItemsQuery } from '@/features/catalog/schema'
import { formatPriceCents } from '@/lib/utils'

/**
 * The query string for a catalog query, in the same format readListItemsQuery reads:
 * "" for no filter, otherwise
 * "?category=sofa&minPrice=300&maxPrice=500&style=nordic&style=modern&room=bedroom".
 * Prices go back to euros because that is what a person types and reads in the URL.
 */
export function toQueryString(query: ListItemsQuery): string {
  const params = new URLSearchParams()
  if (query.category !== undefined) params.set('category', query.category)
  if (query.minPriceCents !== undefined) params.set('minPrice', String(query.minPriceCents / 100))
  if (query.maxPriceCents !== undefined) params.set('maxPrice', String(query.maxPriceCents / 100))
  for (const tag of query.style ?? []) params.append('style', tag)
  for (const tag of query.room ?? []) params.append('room', tag)
  const text = params.toString()
  return text === '' ? '' : `?${text}`
}

/** The catalog URL for a query on `basePath`; clearing every filter gives the bare path (AT-6). */
export function catalogHref(query: ListItemsQuery, basePath = '/catalog'): string {
  return `${basePath}${toQueryString(query)}`
}

/**
 * US-08: reads a price typed in the filter form (US-08b: the minimum or the maximum).
 * Accepts "500", "499.99" and the pt-PT "499,99" (prices are shown with a comma). Returns
 * cents, undefined for an empty field (no price filter), or null when the text is not a valid
 * price. Uses the API's own schema, so the form and the server agree on what a valid price is.
 */
export function parsePriceInput(text: string): number | undefined | null {
  const euros = text.trim().replace(',', '.')
  if (euros === '') return undefined
  const parsed = listItemsQuerySchema.safeParse({ maxPrice: euros })
  return parsed.success ? (parsed.data.maxPriceCents ?? null) : null
}

/** US-08b AT-5: a price bound in cents as the text of its form field ("" when unbounded). */
export function priceFieldText(cents: number | undefined): string {
  return cents === undefined ? '' : String(cents / 100)
}

/** US-08b: what the price form produces: both bounds in cents, or the field to fix. */
export type PriceRangeInput =
  | { ok: true; minPriceCents: number | undefined; maxPriceCents: number | undefined }
  | { ok: false; field: 'minPrice' | 'maxPrice'; message: string }

/** US-08b: the form message for a text that is not a price. */
export const PRICE_INPUT_ERROR = 'Enter a price in euros, e.g. 500 or 499,99.'

/** US-08b AT-4: the form message for a minimum above the maximum. */
export const PRICE_RANGE_INPUT_ERROR = 'The minimum price must not be above the maximum price.'

/**
 * US-08b: reads the two price fields of the filter form. An empty field is "no bound"
 * (AT-3). A text that is not a price, or a minimum above the maximum, gives the field to
 * fix instead of a query, so the form shows the error and sends no request (AT-4).
 */
export function parsePriceRange(minText: string, maxText: string): PriceRangeInput {
  const minPriceCents = parsePriceInput(minText)
  if (minPriceCents === null) return { ok: false, field: 'minPrice', message: PRICE_INPUT_ERROR }
  const maxPriceCents = parsePriceInput(maxText)
  if (maxPriceCents === null) return { ok: false, field: 'maxPrice', message: PRICE_INPUT_ERROR }
  if (minPriceCents !== undefined && maxPriceCents !== undefined && minPriceCents > maxPriceCents) {
    return { ok: false, field: 'minPrice', message: PRICE_RANGE_INPUT_ERROR }
  }
  return { ok: true, minPriceCents, maxPriceCents }
}

/** True when any filter is set, so the UI can offer "Clear filters". */
export function hasFilters(query: ListItemsQuery): boolean {
  return toQueryString(query) !== ''
}

/** Adds the tag when it is not selected, removes it when it is. Undefined when none remain. */
export function toggleTag(tags: string[] | undefined, tag: string): string[] | undefined {
  const current = tags ?? []
  const next = current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
  return next.length === 0 ? undefined : next
}

/** "living-room" -> "Living room": tags are stored as slugs, shown as words. */
export function tagLabel(tag: string): string {
  const words = tag.replaceAll('-', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** US-08b: the cheapest and dearest price of the whole catalog, in whole euros (slider ends). */
export interface PriceSpan {
  minEuros: number
  maxEuros: number
}

/** The slider's ends for the catalog's cheapest and dearest item: whole euros around them. */
export function toPriceSpan(minCents: number, maxCents: number): PriceSpan {
  return { minEuros: Math.floor(minCents / 100), maxEuros: Math.ceil(maxCents / 100) }
}

/**
 * US-08b: the summary next to the price heading:
 * "Any price", "From 300,00 €", "Up to 600,00 €" or "300,00 € – 600,00 €".
 */
export function priceSummary(
  minPriceCents: number | undefined,
  maxPriceCents: number | undefined,
): string {
  if (minPriceCents !== undefined && maxPriceCents !== undefined) {
    return `${formatPriceCents(minPriceCents)} – ${formatPriceCents(maxPriceCents)}`
  }
  if (minPriceCents !== undefined) return `From ${formatPriceCents(minPriceCents)}`
  if (maxPriceCents !== undefined) return `Up to ${formatPriceCents(maxPriceCents)}`
  return 'Any price'
}

/** The two thumb positions (euros) for a range; a missing bound sits at its end of the span. */
export function rangeToSlider(
  minPriceCents: number | undefined,
  maxPriceCents: number | undefined,
  span: PriceSpan,
): [number, number] {
  const clamp = (euros: number) => Math.min(span.maxEuros, Math.max(span.minEuros, euros))
  return [
    minPriceCents === undefined ? span.minEuros : clamp(minPriceCents / 100),
    maxPriceCents === undefined ? span.maxEuros : clamp(maxPriceCents / 100),
  ]
}

/** The field texts for two thumb positions; a thumb at its end of the span is "no bound" (""). */
export function sliderToFieldTexts(low: number, high: number, span: PriceSpan): [string, string] {
  return [low <= span.minEuros ? '' : String(low), high >= span.maxEuros ? '' : String(high)]
}

/** US-08c AT-4: what /catalog shows for its URL. */
export interface CatalogUrlState {
  /** The filters to load the list with (an invalid price range is left out). */
  query: ListItemsQuery
  /** The price fields as they were in the URL, so the user sees what was wrong. */
  priceTexts: { minText: string; maxText: string }
  /** The field at fault when the URL's price range is invalid, otherwise null. */
  priceError: { field: 'minPrice' | 'maxPrice'; message: string } | null
}

/**
 * US-08c AT-4: reads /catalog's search params. A valid URL gives its query. An invalid price
 * range (?minPrice=600&maxPrice=300, ?maxPrice=abc) still shows the catalog: the list is loaded
 * without the price, and the form shows the URL's texts with the error on the field at fault,
 * with the same messages as typing them. Any other invalid filter (an unknown category, a
 * malformed tag) gives null, and the page keeps its not-found page.
 */
export function readCatalogUrl(params: URLSearchParams): CatalogUrlState | null {
  const raw = readListItemsQuery(params)
  // A repeated bound (?minPrice=1&minPrice=2) reads as "1 2": not a price, so its field errs.
  const text = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value.join(' ') : (value ?? '')
  const priceTexts = { minText: text(raw.minPrice), maxText: text(raw.maxPrice) }

  const parsed = listItemsQuerySchema.safeParse(raw)
  if (parsed.success) return { query: parsed.data, priceTexts, priceError: null }

  const withoutPrice = listItemsQuerySchema.safeParse({
    ...raw,
    minPrice: undefined,
    maxPrice: undefined,
  })
  if (!withoutPrice.success) return null

  // The form's reading of the texts: an error, or a range the form accepts (e.g. "499,99").
  const range = parsePriceRange(priceTexts.minText, priceTexts.maxText)
  if (!range.ok) {
    return {
      query: withoutPrice.data,
      priceTexts,
      priceError: { field: range.field, message: range.message },
    }
  }
  const query = {
    ...withoutPrice.data,
    minPriceCents: range.minPriceCents,
    maxPriceCents: range.maxPriceCents,
  }
  return { query, priceTexts, priceError: null }
}
