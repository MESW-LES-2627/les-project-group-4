import { describe, expect, it } from 'vitest'

import { budgetStatus } from '@/features/plan/model/budget'
import { EMPTY_DRAFT_STATE, draftReducer, type DraftState } from '@/features/plan/model/draft'
import { totalPriceCents } from '@/features/plan/model/layout'

import { addAll, lamp, sofa } from '../US-12-running-total/fixtures'

// AT-2 follows the total as the plan changes: the same draft reducer the page uses adds and
// removes the items, and the status is computed from the new total each time.
const BUDGET = 50000 // 500,00 €

function status(state: DraftState) {
  return budgetStatus(totalPriceCents(state.byRoom[1] ?? []), BUDGET)
}

describe(
  'AT-2 — Budget: the total is shown against the budget, and over budget is indicated',
  { tags: ['acceptance', 'US-12b', 'AT-2'] },
  () => {
    it('follows the total: within, then over, then within again', () => {
      expect(status(EMPTY_DRAFT_STATE)).toEqual({
        kind: 'within',
        budgetCents: BUDGET,
        leftCents: BUDGET,
      })

      const withSofa = addAll([sofa])
      expect(status(withSofa)).toEqual({ kind: 'within', budgetCents: BUDGET, leftCents: 100 })

      const withLamp = addAll([lamp], withSofa)
      expect(status(withLamp)).toEqual({ kind: 'over', budgetCents: BUDGET, overCents: 2800 })

      const lampId = withLamp.byRoom[1]!.find((item) => item.name === lamp.name)!.id
      const removed = draftReducer(withLamp, { type: 'remove', roomId: 1, id: lampId })
      expect(status(removed)).toEqual({ kind: 'within', budgetCents: BUDGET, leftCents: 100 })
    })

    it('a total exactly at the budget is within it, with 0 left', () => {
      expect(budgetStatus(52800, 52800)).toEqual({
        kind: 'within',
        budgetCents: 52800,
        leftCents: 0,
      })
    })

    it('one cent above the budget is over it, by one cent', () => {
      expect(budgetStatus(52801, 52800)).toEqual({ kind: 'over', budgetCents: 52800, overCents: 1 })
    })

    it('without a budget there is nothing to compare', () => {
      expect(budgetStatus(52800, null)).toEqual({ kind: 'none' })
    })
  },
)
