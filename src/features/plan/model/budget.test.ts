import { describe, expect, it } from 'vitest'

import { budgetStatus } from './budget'

describe('budgetStatus (US-12b)', () => {
  it('is "none" without a budget', () => {
    expect(budgetStatus(52800, null)).toEqual({ kind: 'none' })
    expect(budgetStatus(52800, undefined)).toEqual({ kind: 'none' })
  })

  it('is within the budget below it, with what is left', () => {
    expect(budgetStatus(52800, 100000)).toEqual({
      kind: 'within',
      budgetCents: 100000,
      leftCents: 47200,
    })
  })

  it('is within the budget when the total equals it, with 0 left', () => {
    expect(budgetStatus(52800, 52800)).toEqual({ kind: 'within', budgetCents: 52800, leftCents: 0 })
  })

  it('is over the budget one cent above it, by a positive amount', () => {
    expect(budgetStatus(52801, 52800)).toEqual({ kind: 'over', budgetCents: 52800, overCents: 1 })
  })

  it('compares an empty plan (total 0) with the budget', () => {
    expect(budgetStatus(0, 50000)).toEqual({ kind: 'within', budgetCents: 50000, leftCents: 50000 })
  })
})
