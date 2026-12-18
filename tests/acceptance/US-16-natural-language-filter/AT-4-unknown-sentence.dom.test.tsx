import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { SENTENCE_NOT_UNDERSTOOD } from '@/features/catalog/model/naturalLanguage'

import { CATALOG, renderCatalog, shownNames, submitSentence } from './fixtures'

// AT-4 in the catalog: an unknown sentence shows the not-understood message and changes
// nothing: no request, the same URL, the same chips, price and list. The message points to the
// filters below, and they still work. US-18 (#45) owns the full fallback and may replace the text.

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-4 — Unknown sentence: the fallback message is shown and no filters are invented',
  { tags: ['acceptance', 'US-16', 'AT-4'] },
  () => {
    it('shows the message; sends nothing; keeps the filters, the URL and the list', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog('/catalog?maxPrice=600&style=modern')

      await submitSentence('asdf qwerty')

      expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
      expect(screen.getByLabelText('Describe what you want')).toHaveAccessibleDescription(SENTENCE_NOT_UNDERSTOOD)
      expect(fetchMock).not.toHaveBeenCalled()
      expect(window.location.search).toBe('?maxPrice=600&style=modern')
      expect(screen.getByRole('button', { name: 'Modern', pressed: true })).toBeInTheDocument()
      expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1)
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('600')
      expect(shownNames()).toHaveLength(CATALOG.length)
    })

    it('a negated tag alone is not understood either: "not nordic" does not press Nordic', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()

      await submitSentence('not nordic')

      expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
      expect(screen.getByRole('button', { name: 'Nordic', pressed: false })).toBeInTheDocument()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('the filters below still work after the message, as it says', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()
      await submitSentence('asdf qwerty')

      await userEvent.setup().click(screen.getByRole('button', { name: 'Nordic' }))

      expect(screen.getByRole('button', { name: 'Nordic', pressed: true })).toBeInTheDocument()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?style=nordic', expect.anything())
      expect(window.location.search).toBe('?style=nordic')
    })

    it('the message goes away when the sentence is edited', async () => {
      vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()
      await submitSentence('asdf qwerty')

      await userEvent.setup().type(screen.getByLabelText('Describe what you want'), 'x')

      expect(screen.queryByRole('alert')).toBeNull()
    })
  },
)
