import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { findManyInCatalog, getItems, namesWhere, renderCatalog, shownNames, submitSentence } from './fixtures'

// AT-3 in the catalog: a sentence with two styles and two room types presses all four chips
// (several chips in one facet = OR, US-08c) and shows the items of either style in either room.

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({ getDb: () => ({ item: { findMany } }) }))

let fetchMock: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  findMany.mockImplementation(findManyInCatalog)
  fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input) => getItems(new URL(String(input), 'http://localhost').search))
})

afterEach(() => {
  vi.restoreAllMocks()
  findMany.mockReset()
})

describe(
  'AT-3 — Facet logic: given multiple tags, they are mapped with OR within a facet and AND across facets',
  { tags: ['acceptance', 'US-16', 'AT-3'] },
  () => {
    it('"nordic or modern bedroom or living room" presses the four chips and shows the OR/AND result', async () => {
      renderCatalog()

      await submitSentence('nordic or modern bedroom or living room')

      for (const name of ['Nordic', 'Modern', 'Bedroom', 'Living room']) {
        expect(screen.getByRole('button', { name, pressed: true })).toBeInTheDocument()
      }
      expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(4)
      expect(window.location.search).toBe('?style=nordic&style=modern&room=bedroom&room=living-room')
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/api/items?style=nordic&style=modern&room=bedroom&room=living-room',
        expect.anything(),
      )
      const expected = namesWhere(
        (item) =>
          ['nordic', 'modern'].some((tag) => item.styleTags.includes(tag)) &&
          ['bedroom', 'living-room'].some((tag) => item.roomTypeTags.includes(tag)),
      )
      await waitFor(() => expect(shownNames()).toEqual(expected))
    })
  },
)
