import { describe, expect, it } from 'vitest'

import {
  BUDGET_INPUT_ERROR,
  BUDGET_ZERO_ERROR,
  budgetFieldText,
  parseBudgetInput,
  pickBudgetError,
} from './roomBudget'

describe('parseBudgetInput (US-12b)', () => {
  it.each([
    ['600', 60000],
    ['499,99', 49999],
    ['1250,5', 125050],
    ['1.5', 150],
    [' 0,01 ', 1],
    ['21474836,47', 2147483647],
  ])('reads %j as %i cents', (text, cents) => {
    expect(parseBudgetInput(text)).toEqual({ ok: true, budgetCents: cents })
  })

  it('reads an empty field as no budget', () => {
    expect(parseBudgetInput('')).toEqual({ ok: true, budgetCents: null })
    expect(parseBudgetInput('   ')).toEqual({ ok: true, budgetCents: null })
  })

  it.each(['abc', '-1', '0,001', '1 000', '600 €', '21474836,48'])('rejects %j', (text) => {
    expect(parseBudgetInput(text)).toEqual({ ok: false, message: BUDGET_INPUT_ERROR })
  })

  it.each(['0', '0,00'])('rejects %j: a budget must be above 0', (text) => {
    expect(parseBudgetInput(text)).toEqual({ ok: false, message: BUDGET_ZERO_ERROR })
  })
})

describe('budgetFieldText (US-12b)', () => {
  it.each([
    [null, ''],
    [60000, '600'],
    [125050, '1250,50'],
    [49999, '499,99'],
    [1, '0,01'],
  ])('shows %j as %j', (cents, text) => {
    expect(budgetFieldText(cents)).toBe(text)
  })

  it('round-trips through parseBudgetInput', () => {
    for (const cents of [1, 99, 100, 125050, 2147483647]) {
      expect(parseBudgetInput(budgetFieldText(cents))).toEqual({ ok: true, budgetCents: cents })
    }
  })
})

describe('pickBudgetError (US-12b)', () => {
  it('names the field in the server message', () => {
    expect(pickBudgetError({ budgetCents: 'must be greater than 0' })).toBe(
      'Budget must be greater than 0',
    )
  })

  it('is undefined when the server did not reject the budget', () => {
    expect(pickBudgetError({ widthCm: 'is too large' })).toBeUndefined()
    expect(pickBudgetError({ budgetCents: '  ' })).toBeUndefined()
  })
})
