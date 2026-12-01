import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { item, renderCatalogFor } from './fixtures'

// AT-1 on the rendered catalog. jsdom has no layout engine, so "beside" and "stacked" are
// checked here through what decides them: one panel (a labelled <aside>) that holds every
// filter, the results after it in reading order, and the grid classes that put them in one
// column below Tailwind's lg breakpoint (1024 px) and in two columns from lg up. The real
// rendering is shown by the desktop and phone screenshots on the PR.

describe(
  'AT-1 — Panel: the filters are in a card beside the results on a large screen, above them on a small one',
  { tags: ['acceptance', 'US-08c', 'AT-1'] },
  () => {
    it('puts every filter (category, price, style, room type) in the "Filters" panel', () => {
      renderCatalogFor('/catalog')

      const panel = screen.getByRole('complementary', { name: 'Filters' })
      expect(within(panel).getByRole('heading', { name: 'Filters' })).toBeInTheDocument()
      expect(within(panel).getByRole('navigation', { name: 'Categories' })).toBeInTheDocument()
      expect(within(panel).getByRole('group', { name: 'Price' })).toBeInTheDocument()
      expect(within(panel).getByRole('group', { name: 'Style' })).toBeInTheDocument()
      expect(within(panel).getByRole('group', { name: 'Room type' })).toBeInTheDocument()
      // No filter is left outside the panel.
      expect(screen.getAllByRole('navigation', { name: 'Categories' })).toHaveLength(1)
      expect(screen.getAllByRole('group', { name: 'Price' })).toHaveLength(1)
    })

    it('keeps the results outside the panel and after it, so a small screen stacks the panel above them', () => {
      renderCatalogFor('/catalog', { initialItems: [item(1, 'Oslo sofa')] })

      const panel = screen.getByRole('complementary', { name: 'Filters' })
      const result = screen.getByText('Oslo sofa')
      expect(panel).not.toContainElement(result)
      expect(panel.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })

    it('is a card in a grid of one column below lg and two columns (panel, results) from lg up', () => {
      renderCatalogFor('/catalog', { initialItems: [item(1, 'Oslo sofa')] })

      const panel = screen.getByRole('complementary', { name: 'Filters' })
      expect(panel).toHaveClass('rounded-lg', 'border', 'bg-card')
      const grid = panel.parentElement as HTMLElement
      expect(grid).toHaveClass('grid', 'lg:grid-cols-[17rem_minmax(0,1fr)]')
      // No column count below lg: the grid stays one column, so the panel is above the results.
      expect([...grid.classList].filter((name) => /^(sm:|md:)?grid-cols-/.test(name))).toEqual([])
      expect(grid).toContainElement(screen.getByText('Oslo sofa'))
    })
  },
)
