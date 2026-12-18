import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { PlacedItem } from '@/features/plan/model/layout'

import { DraftProbe, SeedDraft } from '../draft-state'
import { renderCatalog, submitSentence } from './fixtures'

// AT-5 on the page: a sentence, understood or not, never touches a layout. The room the
// catalog adds to and its unsaved plan (DraftLayoutsProvider) stay as they were, no item is
// placed, the page stays on /catalog, and the only requests are GET /api/items.

afterEach(() => {
  vi.restoreAllMocks()
})

const room = { id: 3, name: 'Bedroom', widthCm: 400, lengthCm: 300 }

const placed: PlacedItem[] = [
  { id: 'a', catalogItemId: 2, name: 'Double bed, oak', widthCm: 160, depthCm: 205, priceCents: 44900, xCm: 200, yCm: 150, rotationDeg: 0 },
  { id: 'b', catalogItemId: 9, name: 'Bedside table lamp', widthCm: 30, depthCm: 30, priceCents: 2900, xCm: 50, yCm: 50, rotationDeg: 0 },
]

describe(
  'AT-5 — Filters only: whatever the sentence, no layout is generated, no item is placed and only the catalog filters change',
  { tags: ['acceptance', 'US-16', 'AT-5'] },
  () => {
    it.each([
      'Nordic bedroom under €500',
      'generate a layout for my bedroom and place a nordic bed',
      'add the double bed to my room and save the layout',
      'asdf qwerty',
    ])('%j: the draft plan and target room are unchanged; only /api/items is requested', async (sentence) => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog('/catalog', (node) => (
        <SeedDraft drafts={{ [room.id]: placed }} currentRoom={room}>
          {node}
          <DraftProbe roomIds={[room.id]} />
        </SeedDraft>
      ))
      expect(screen.getByTestId('draft-probe')).toHaveTextContent('current:3 room3:2')

      await submitSentence(sentence)

      expect(screen.getByTestId('draft-probe')).toHaveTextContent('current:3 room3:2')
      expect(window.location.pathname).toBe('/catalog')
      for (const [input, init] of fetchMock.mock.calls) {
        expect(new URL(String(input), 'http://localhost').pathname).toBe('/api/items')
        expect(init?.method).toBe('GET')
      }
    })
  },
)
