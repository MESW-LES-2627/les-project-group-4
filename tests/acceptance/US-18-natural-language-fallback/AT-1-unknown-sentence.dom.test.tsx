import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SENTENCE_NOT_UNDERSTOOD } from '@/features/catalog/model/naturalLanguage'

import { CATALOG, renderCatalog, shownNames, submitSentence } from './fixtures'

// AT-1 in the catalog: submitting an unmappable sentence shows a clear message and leaves the
// unfiltered list in place, rather than silently rendering an empty filtered catalog.

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-1 — Unknown sentence: a clear message is shown and no silent empty result appears',
  { tags: ['acceptance', 'US-18', 'AT-1'] },
  () => {
    it('shows the fallback message and keeps the full catalog instead of emptying it', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()

      await submitSentence('asdf qwerty')

      expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
      expect(screen.getByLabelText('Describe what you want')).toHaveAccessibleDescription(
        SENTENCE_NOT_UNDERSTOOD,
      )
      expect(fetchMock).not.toHaveBeenCalled()
      expect(window.location.search).toBe('')
      expect(shownNames()).toHaveLength(CATALOG.length)
      expect(screen.queryByText(/no items/i)).toBeNull()
    })

    it('keeps the filters that were already applied', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog('/catalog?maxPrice=600&style=modern')

      await submitSentence('asdf qwerty')

      expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
      expect(fetchMock).not.toHaveBeenCalled()
      expect(window.location.search).toBe('?maxPrice=600&style=modern')
      expect(screen.getByRole('button', { name: 'Modern', pressed: true })).toBeInTheDocument()
      expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1)
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('600')
    })
  },
)
