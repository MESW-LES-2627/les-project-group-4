import { render } from '@testing-library/react'
import type { ComponentProps } from 'react'

import { CatalogBrowser } from '@/features/catalog/components/CatalogBrowser'
import { readCatalogUrl } from '@/features/catalog/model/catalogFilters'
import type { CatalogItem } from '@/features/catalog/types'
import { DraftLayoutsProvider } from '@/features/plan/components/DraftLayoutsProvider'

/** The tags the seed uses, enough for two chips per facet. */
export const TAG_OPTIONS = { style: ['modern', 'nordic'], room: ['bedroom', 'living-room'] }

/** A catalog whose items cost from 0 € to 1000 €, as the page passes it to the slider. */
export const PRICE_SPAN = { minEuros: 0, maxEuros: 1000 }

/** One catalog item; only its name is read by these ATs. */
export function item(id: number, name: string): CatalogItem {
  return {
    id,
    slug: `item-${id}`,
    name,
    category: 'sofa',
    widthCm: 100,
    depthCm: 80,
    heightCm: 80,
    priceCents: 30000,
    styleTags: ['nordic'],
    roomTypeTags: ['living-room'],
  }
}

/**
 * What src/app/catalog/page.tsx does with its URL: readCatalogUrl, then CatalogBrowser with
 * the query, the price texts and the price error. Throws for a URL the page sends to not-found.
 */
export function renderCatalogFor(
  url: string,
  props: Partial<ComponentProps<typeof CatalogBrowser>> = {},
) {
  const state = readCatalogUrl(new URL(url, 'http://localhost').searchParams)
  if (state === null) throw new Error(`${url} shows the not-found page`)
  render(
    <DraftLayoutsProvider>
      <CatalogBrowser
        initialQuery={state.query}
        initialPriceTexts={state.priceTexts}
        initialPriceError={state.priceError}
        initialItems={[]}
        tagOptions={TAG_OPTIONS}
        priceSpan={PRICE_SPAN}
        {...props}
      />
    </DraftLayoutsProvider>,
  )
}
