/**
 * US-12b — the running total against the room's budget. Pure functions. The plan feature
 * owns totals and must not import rooms (CH-04), so the budget arrives as plain whole cents,
 * or null when the room has no budget.
 */

export type BudgetStatus =
  /** No budget: the plan shows the US-12 total only. */
  | { kind: 'none' }
  /** AT-2: the total is at or under the budget; `leftCents` can be 0. */
  | { kind: 'within'; budgetCents: number; leftCents: number }
  /** AT-2: the total is above the budget, by `overCents` (always > 0). */
  | { kind: 'over'; budgetCents: number; overCents: number }

/** AT-2: where the total stands against the budget. Equal to the budget is still within it. */
export function budgetStatus(
  totalCents: number,
  budgetCents: number | null | undefined,
): BudgetStatus {
  if (budgetCents === null || budgetCents === undefined) return { kind: 'none' }
  return totalCents <= budgetCents
    ? { kind: 'within', budgetCents, leftCents: budgetCents - totalCents }
    : { kind: 'over', budgetCents, overCents: totalCents - budgetCents }
}
