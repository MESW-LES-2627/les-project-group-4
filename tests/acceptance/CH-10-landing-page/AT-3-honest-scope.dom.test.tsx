import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderLanding } from './fixtures'

describe(
  'AT-3 — Honest scope: no claims outside the MVP and the preview is illustrative only',
  { tags: ['acceptance', 'CH-10', 'AT-3'] },
  () => {
    it('makes no out-of-scope product claims', () => {
      renderLanding()

      const main = screen.getByRole('main')
      expect(main).not.toHaveTextContent(
        /account|sign in|sign up|log in|live stock|in stock|stock level|\bmap\b|generated layout|automatic layout/i,
      )
    })

    it('labels the plan preview as illustrative', () => {
      renderLanding()

      const preview = screen.getByRole('img', { name: /illustrative/i })
      expect(preview).toBeInTheDocument()
      expect(screen.getByText(/illustrative preview/i)).toBeInTheDocument()
      expect(screen.getByText(/sample room and prices/i)).toBeInTheDocument()
    })
  },
)
