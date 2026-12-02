import { parsePriceInput } from '@/features/catalog/model/catalogFilters'

// US-12b: the budget field of the Edit room form. The amount is typed in euros and parsed
// like the catalog's price filter (comma or point decimals, at most 2, whole cents, at most
// MAX_INT cents), so no euro amount is ever a float.

/** The form message for text that is not an amount in euros. */
export const BUDGET_INPUT_ERROR = 'Enter a budget in euros, e.g. 500 or 499,99.'

/** The form message for 0: a budget must be above 0 (the API and the database agree). */
export const BUDGET_ZERO_ERROR = 'Enter a budget above 0 €, or leave it empty for no budget.'

/** What the budget field holds: whole cents, null for "no budget", or the message to show. */
export type BudgetInput = { ok: true; budgetCents: number | null } | { ok: false; message: string }

/** AT-1: the typed budget. Empty means no budget (null), which also removes a stored one. */
export function parseBudgetInput(text: string): BudgetInput {
  const cents = parsePriceInput(text)
  if (cents === undefined) return { ok: true, budgetCents: null }
  if (cents === null) return { ok: false, message: BUDGET_INPUT_ERROR }
  if (cents === 0) return { ok: false, message: BUDGET_ZERO_ERROR }
  return { ok: true, budgetCents: cents }
}

/** AT-1: a stored budget as the field's text, e.g. 60000 -> "600", 125050 -> "1250,50". */
export function budgetFieldText(budgetCents: number | null): string {
  if (budgetCents === null) return ''
  const euros = Math.floor(budgetCents / 100)
  const cents = budgetCents % 100
  return cents === 0 ? String(euros) : `${euros},${String(cents).padStart(2, '0')}`
}

/**
 * The server's budget error (400 { errors: { budgetCents } }) as the field's message, or
 * undefined when there is none. mapServerFieldErrors knows only the name and the dimensions,
 * so without this the message would be lost.
 */
export function pickBudgetError(fieldErrors: Record<string, string>): string | undefined {
  const message = fieldErrors.budgetCents?.trim()
  return message ? `Budget ${message}` : undefined
}
