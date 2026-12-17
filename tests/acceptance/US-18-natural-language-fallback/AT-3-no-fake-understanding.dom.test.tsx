import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { NaturalLanguageFilter } from '@/features/catalog/components/NaturalLanguageFilter'
import { SENTENCE_NOT_UNDERSTOOD } from '@/features/catalog/model/naturalLanguage'

import { CATALOG, VOCABULARY, renderCatalog, shownNames, submitSentence } from './fixtures'

// AT-3 in the catalog: a failed sentence shows only the honest fallback. It does not present a
// partial "Not used" status, does not apply filters and sends no request, so nothing can be
// mistaken for an LLM response or claimed understanding.

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-3 — No fake understanding: the app does not claim to understand, invent filters or fake an LLM response',
  { tags: ['acceptance', 'US-18', 'AT-3'] },
  () => {
    it('shows only the fallback, with no status, filters or request', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => Response.json([]))
      renderCatalog()

      await submitSentence('make it pretty')

      expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
      expect(screen.queryByRole('status')).toBeNull()
      expect(screen.queryByText(/not used:/i)).toBeNull()
      expect(fetchMock).not.toHaveBeenCalled()
      expect(window.location.search).toBe('')
      expect(screen.queryAllByRole('button', { pressed: true })).toHaveLength(0)
      expect(shownNames()).toHaveLength(CATALOG.length)
    })

    it('never calls onApply when the mapping fails', async () => {
      const onApply = vi.fn()
      render(<NaturalLanguageFilter vocabulary={VOCABULARY} onApply={onApply} />)

      await userEvent
        .setup()
        .type(screen.getByLabelText('Describe what you want'), 'not nordic{Enter}')

      expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
      expect(screen.queryByRole('status')).toBeNull()
      expect(onApply).not.toHaveBeenCalled()
    })
  },
)
