import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { findManyInCatalog, getItems, renderCatalog, submitSentence } from './fixtures'

// AT-1 in the catalog: submitting the sentence sets the panel's filters to style Nordic, room
// type Bedroom and a maximum price of 500 €, and the list is loaded with exactly those.

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }))

vi.mock('@/lib/db', () => ({ getDb: () => ({ item: { findMany } }) }))

let fetchMock: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  findMany.mockImplementation(findManyInCatalog)
  // The list loads from the real GET /api/items route, over the seeded catalog.
  fetchMock = vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input) => getItems(new URL(String(input), 'http://localhost').search))
})

afterEach(() => {
  vi.restoreAllMocks()
  findMany.mockReset()
})

function expectStoryFilters() {
  expect(screen.getByRole('button', { name: 'Nordic', pressed: true })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Bedroom', pressed: true })).toBeInTheDocument()
  expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(2)
  expect(screen.getByLabelText('Minimum price (€)')).toHaveValue('')
  expect(screen.getByLabelText('Maximum price (€)')).toHaveValue('500')
  expect(screen.getByRole('group', { name: 'Price' })).toHaveTextContent('Up to 500,00 €')
  expect(screen.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page')
  expect(window.location.search).toBe('?maxPrice=500&style=nordic&room=bedroom')
  expect(fetchMock).toHaveBeenLastCalledWith('/api/items?maxPrice=500&style=nordic&room=bedroom', expect.anything())
}

describe(
  'AT-1 — Sentence to filters: submitting "Nordic bedroom under €500" sets style=nordic, roomType=bedroom and price<=500',
  { tags: ['acceptance', 'US-16', 'AT-1'] },
  () => {
    it('offers a labelled sentence box with an Apply button in the Filters panel', () => {
      renderCatalog()

      const panel = screen.getByRole('complementary', { name: 'Filters' })
      expect(panel).toContainElement(screen.getByLabelText('Describe what you want'))
      expect(panel).toContainElement(screen.getByRole('button', { name: 'Apply' }))
      expect(screen.getByRole('form', { name: 'Filters from a sentence' })).toBeInTheDocument()
    })

    it('Apply sets the three filters in the panel, the URL and the request', async () => {
      renderCatalog()

      await submitSentence('Nordic bedroom under €500')

      expectStoryFilters()
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('Enter in the box submits it too', async () => {
      renderCatalog()
      const user = userEvent.setup()

      await user.type(screen.getByLabelText('Describe what you want'), 'Nordic bedroom under €500{Enter}')

      expectStoryFilters()
    })

    it('the sentence replaces the filters that were set ("the filters become")', async () => {
      renderCatalog('/catalog?category=sofa&minPrice=100&maxPrice=900&style=modern&room=office')

      await submitSentence('Nordic bedroom under €500')

      expectStoryFilters()
    })

    it('an empty box changes nothing and sends nothing', async () => {
      renderCatalog('/catalog?style=modern')

      await userEvent.setup().click(screen.getByRole('button', { name: 'Apply' }))

      expect(fetchMock).not.toHaveBeenCalled()
      expect(window.location.search).toBe('?style=modern')
      expect(screen.getByRole('button', { name: 'Modern', pressed: true })).toBeInTheDocument()
      expect(screen.queryByRole('alert')).toBeNull()
    })

    it('words it did not use are listed, so nothing looks understood that was not', async () => {
      renderCatalog()

      await submitSentence('Nordic spaceship bedroom under €500')

      expectStoryFilters()
      expect(screen.getByRole('status')).toHaveTextContent('Not used: spaceship.')
      expect(screen.getByLabelText('Describe what you want')).toHaveAccessibleDescription('Not used: spaceship.')
    })

    it('"Clear filters" also empties the sentence box', async () => {
      renderCatalog()
      await submitSentence('Nordic spaceship bedroom under €500')

      await userEvent.setup().click(screen.getByRole('button', { name: 'Clear filters' }))

      expect(screen.getByLabelText('Describe what you want')).toHaveValue('')
      expect(screen.queryByRole('status')).toBeNull()
      expect(window.location.search).toBe('')
    })
  },
)
