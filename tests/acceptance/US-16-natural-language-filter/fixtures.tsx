import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'

import { GET } from '@/app/api/items/route'
import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { readCatalogUrl, toPriceSpan } from '@/features/catalog/model/catalogFilters'
import type { FilterVocabulary } from '@/features/catalog/model/naturalLanguage'
import type { CatalogItem } from '@/features/catalog/types'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

import { SEED_ITEMS } from '../../../prisma/seed-data'

// US-16 runs against the real sample catalog (prisma/seed-data), so "only the matching items
// are shown" is checked on data where some items match and others do not.

/** The seeded items as GET /api/items returns them (ITEM_SELECT), ids in seed order. */
export const CATALOG: CatalogItem[] = SEED_ITEMS.map((seed, index) => ({
  id: index + 1,
  slug: seed.slug,
  name: seed.name,
  category: seed.category,
  widthCm: seed.widthCm,
  depthCm: seed.depthCm,
  heightCm: seed.heightCm,
  priceCents: seed.priceCents,
  styleTags: seed.styleTags,
  roomTypeTags: seed.roomTypeTags,
}))

/** The tag options the page passes (findTagOptions): every tag in the catalog, sorted. */
export const VOCABULARY: FilterVocabulary = {
  style: [...new Set(CATALOG.flatMap((item) => item.styleTags))].sort(),
  room: [...new Set(CATALOG.flatMap((item) => item.roomTypeTags))].sort(),
}

interface ItemsWhere {
  category?: string
  priceCents?: { gte?: number; lte?: number }
  styleTags?: { hasSome: string[] }
  roomTypeTags?: { hasSome: string[] }
}

const KNOWN_WHERE_KEYS = new Set(['category', 'priceCents', 'styleTags', 'roomTypeTags'])

/**
 * An in-memory item.findMany over CATALOG that applies the where clause the way PostgreSQL
 * does: keys ANDed, hasSome = any of the tags, gte/lte inclusive; sorted like findItems.
 * An unknown key throws, so a filter the fake does not apply can never pass silently.
 */
export async function findManyInCatalog({ where }: { where?: ItemsWhere }): Promise<CatalogItem[]> {
  for (const key of Object.keys(where ?? {})) {
    if (!KNOWN_WHERE_KEYS.has(key)) throw new Error(`findManyInCatalog does not apply "${key}"`)
  }
  const matches = CATALOG.filter((item) => {
    if (where === undefined) return true
    if (where.category !== undefined && item.category !== where.category) return false
    const { gte, lte } = where.priceCents ?? {}
    if (gte !== undefined && item.priceCents < gte) return false
    if (lte !== undefined && item.priceCents > lte) return false
    if (where.styleTags && !where.styleTags.hasSome.some((tag) => item.styleTags.includes(tag))) return false
    if (where.roomTypeTags && !where.roomTypeTags.hasSome.some((tag) => item.roomTypeTags.includes(tag))) return false
    return true
  })
  return matches.sort(
    (a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name) || a.id - b.id,
  )
}

/** Names of the catalog items for which `keep` is true, in findItems order. */
export function namesWhere(keep: (item: CatalogItem) => boolean): string[] {
  return CATALOG.filter(keep)
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name) || a.id - b.id)
    .map((item) => item.name)
}

/** Calls the real GET /api/items route for a catalog query string ("?style=nordic"). */
export function getItems(queryString: string): Promise<Response> {
  return GET(new Request(`http://localhost/api/items${queryString}`))
}

/**
 * What src/app/catalog/page.tsx renders for `url`: the whole seeded catalog, its tags and its
 * price span. The address bar shows `url`, as after a real page load. `wrap` puts providers
 * around it; DraftLayoutsProvider is always there, as in the root layout.
 */
export function renderCatalog(url = '/catalog', wrap: (node: ReactNode) => ReactNode = (node) => node) {
  window.history.replaceState(null, '', url)
  const state = readCatalogUrl(new URL(url, 'http://localhost').searchParams)
  if (state === null) throw new Error(`${url} shows the not-found page`)
  const prices = CATALOG.map((item) => item.priceCents)
  render(
    <DraftLayoutsProvider>
      {wrap(
        <CatalogBrowser
          initialQuery={state.query}
          initialPriceTexts={state.priceTexts}
          initialPriceError={state.priceError}
          initialItems={CATALOG}
          tagOptions={VOCABULARY}
          priceSpan={toPriceSpan(Math.min(...prices), Math.max(...prices))}
        />,
      )}
    </DraftLayoutsProvider>,
  )
}

/** Types `sentence` in the sentence box and presses Apply. */
export async function submitSentence(sentence: string) {
  const user = userEvent.setup()
  const box = screen.getByLabelText('Describe what you want')
  await user.clear(box)
  await user.type(box, sentence)
  await user.click(screen.getByRole('button', { name: 'Apply' }))
}

/** The names of the catalog items the page shows, in findItems order. */
export function shownNames(): string[] {
  return namesWhere((item) => screen.queryByText(item.name, { exact: true }) !== null)
}
