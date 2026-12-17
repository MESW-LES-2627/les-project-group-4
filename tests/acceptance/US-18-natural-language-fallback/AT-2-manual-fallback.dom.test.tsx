import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SENTENCE_NOT_UNDERSTOOD } from '@/features/catalog/model/naturalLanguage'

import { findManyInCatalog, getItems, namesWhere, renderCatalog, shownNames, submitSentence } from './fixtures'

// AT-2 in the catalog: after the fallback message, the manual filters are not blocked or
// disabled. The category links, the price fields and the tag chips all still work.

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

async function showFallback() {
  await submitSentence('asdf qwerty')
  expect(screen.getByRole('alert')).toHaveTextContent(SENTENCE_NOT_UNDERSTOOD)
  expect(fetchMock).not.toHaveBeenCalled()
}

describe(
  'AT-2 — Manual fallback: after the fallback message, category, price and tag filters remain fully usable',
  { tags: ['acceptance', 'US-18', 'AT-2'] },
  () => {
    it('keeps every manual filter control available after the message', async () => {
      renderCatalog()
      await showFallback()

      expect(screen.getByRole('link', { name: 'Sofas' })).toHaveAttribute(
        'href',
        '/catalog?category=sofa',
      )
      expect(screen.getByLabelText('Minimum price (€)')).toBeEnabled()
      expect(screen.getByLabelText('Maximum price (€)')).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Nordic' })).toBeEnabled()
      expect(screen.getByRole('button', { name: 'Bedroom' })).toBeEnabled()
    })

    it('the price filter still applies after the message', async () => {
      renderCatalog()
      await showFallback()

      await userEvent.setup().type(screen.getByLabelText('Maximum price (€)'), '300{Enter}')

      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?maxPrice=300', expect.anything())
      expect(window.location.search).toBe('?maxPrice=300')
      expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('300')
      await waitFor(() =>
        expect(shownNames()).toEqual(namesWhere((item) => item.priceCents <= 30000)),
      )
    })

    it('the tag filters still apply after the message', async () => {
      renderCatalog()
      await showFallback()

      await userEvent.setup().click(screen.getByRole('button', { name: 'Nordic' }))

      expect(screen.getByRole('button', { name: 'Nordic', pressed: true })).toBeInTheDocument()
      expect(fetchMock).toHaveBeenLastCalledWith('/api/items?style=nordic', expect.anything())
      expect(window.location.search).toBe('?style=nordic')
      await waitFor(() =>
        expect(shownNames()).toEqual(
          namesWhere((item) => item.styleTags.includes('nordic')),
        ),
      )
    })

    it('category links keep carrying the manual filters after the message', async () => {
      renderCatalog()
      await showFallback()
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Maximum price (€)'), '100{Enter}')
      await user.click(screen.getByRole('button', { name: 'Nordic' }))

      expect(screen.getByRole('link', { name: 'Sofas' })).toHaveAttribute(
        'href',
        '/catalog?category=sofa&maxPrice=100&style=nordic',
      )
    })
  },
)
