import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  CATALOG,
  findManyInCatalog,
  getItems,
  namesWhere,
  renderCatalog,
  shownNames,
  submitSentence,
} from './fixtures'

// AT-2 in the catalog: after a sentence is submitted, the list re-renders with only the items
// that match all three conditions. The request goes to the real GET /api/items route over the
// seeded catalog, so what is shown is what the API returns for those filters.

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({ getDb: () => ({ item: { findMany } }) }))

beforeEach(() => {
  findMany.mockImplementation(findManyInCatalog)
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) =>
    getItems(new URL(String(input), 'http://localhost').search),
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  findMany.mockReset()
})

describe(
  'AT-2 — Applied: given the mapped filters, the catalog shows only items matching all three conditions',
  { tags: ['acceptance', 'US-16', 'AT-2'] },
  () => {
    it('"Nordic bedroom under €200" leaves only the nordic bedroom items up to 200 €', async () => {
      renderCatalog()
      expect(shownNames()).toHaveLength(CATALOG.length)

      await submitSentence('Nordic bedroom under €200')

      await waitFor(() => expect(shownNames()).toEqual(['Compact writing desk', 'Bedside table lamp']))
      expect(screen.queryByText('Double bed, oak')).toBeNull()
      expect(screen.queryByText('Nordic 3-seat sofa')).toBeNull()
      expect(screen.queryByText('Single bed, white')).toBeNull()
    })

    it('"Nordic bedroom under €500" shows exactly the matching items', async () => {
      renderCatalog()

      await submitSentence('Nordic bedroom under €500')

      const expected = namesWhere(
        (item) =>
          item.styleTags.includes('nordic') &&
          item.roomTypeTags.includes('bedroom') &&
          item.priceCents <= 50000,
      )
      await waitFor(() => expect(shownNames()).toEqual(expected))
    })
  },
)
