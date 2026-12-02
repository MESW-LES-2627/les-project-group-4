import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { PlacedItemsList } from '@/features/plan/components/PlacedItemsList'

import { budgetLine, lamp, renderRoomDetails, room, sofa } from './fixtures'

/** The US-12 Total row; it must look the same with and without a budget. */
function totalRow() {
  return screen.getByText('Total').parentElement
}

describe(
  'AT-2 — Budget: the total is shown against the budget, and over budget is indicated',
  { tags: ['acceptance', 'US-12b', 'AT-2'] },
  () => {
    it('under the budget: the Total row is unchanged and the line says what is left', () => {
      render(<PlacedItemsList items={[sofa, lamp]} budgetCents={100000} />)

      expect(totalRow()).toHaveTextContent(/^Total\s*528,00 €$/)
      expect(budgetLine()).toHaveTextContent(/^Budget 1\s000,00 € · 472,00 € left$/)
      expect(budgetLine()).toHaveAttribute('aria-live', 'polite')
      expect(budgetLine()).not.toHaveClass('text-destructive')
      expect(budgetLine()?.querySelector('svg')).toBeNull()
    })

    it('exactly at the budget is within it: 0,00 € left, not over', () => {
      render(<PlacedItemsList items={[sofa, lamp]} budgetCents={52800} />)

      expect(budgetLine()).toHaveTextContent(/^Budget 528,00 € · 0,00 € left$/)
      expect(budgetLine()).not.toHaveClass('text-destructive')
    })

    it('over the budget: says by how much, in words, with an icon and the danger colour', () => {
      render(<PlacedItemsList items={[sofa, lamp]} budgetCents={50000} />)

      expect(totalRow()).toHaveTextContent(/^Total\s*528,00 €$/)
      expect(budgetLine()).toHaveTextContent(/^Budget 500,00 € · 28,00 € over$/)
      expect(budgetLine()).toHaveClass('text-destructive')
      expect(budgetLine()?.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    })

    it('without a budget nothing changes (US-12)', () => {
      render(<PlacedItemsList items={[sofa, lamp]} budgetCents={null} />)

      expect(totalRow()).toHaveTextContent(/^Total\s*528,00 €$/)
      expect(budgetLine()).toBeNull()
    })

    it('with a budget and no items: the empty message and the whole budget left, no Total', () => {
      render(<PlacedItemsList items={[]} budgetCents={50000} />)

      expect(screen.getByText('No items placed in this room yet.')).toBeInTheDocument()
      expect(budgetLine()).toHaveTextContent(/^Budget 500,00 € · 500,00 € left$/)
      expect(screen.queryByText('Total')).not.toBeInTheDocument()
    })

    it('on the room page the line follows the total, in the same live region', async () => {
      const user = userEvent.setup()
      renderRoomDetails({ room: { ...room, budgetCents: 50000 }, placedItems: [sofa, lamp] })

      const line = await screen.findByText(/28,00 € over/)
      const region = line.closest('p')
      expect(region).toHaveTextContent(/^Budget 500,00 € · 28,00 € over$/)

      await user.click(screen.getByRole('button', { name: 'Remove Bedside lamp' }))
      expect(region).toHaveTextContent(/^Budget 500,00 € · 1,00 € left$/)

      await user.click(screen.getByRole('button', { name: 'Remove Nordic 3-seat sofa' }))
      // The last item is gone: the same element now says the whole budget is left.
      expect(region).toBeInTheDocument()
      expect(region).toHaveTextContent(/^Budget 500,00 € · 500,00 € left$/)
    })
  },
)
