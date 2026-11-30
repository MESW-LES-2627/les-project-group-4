import { beforeEach, describe, expect, it, vi } from 'vitest'

import { findPriceSpan } from './items'

// US-08b: the ends of the price slider. The database is mocked; Prisma's aggregate returns
// null for _min/_max when the table is empty.

const { aggregate } = vi.hoisted(() => ({ aggregate: vi.fn() }))

vi.mock('@/lib/db', () => ({
  getDb: () => ({ item: { aggregate } }),
}))

beforeEach(() => {
  aggregate.mockReset()
})

describe('findPriceSpan', () => {
  it('asks for the cheapest and the dearest price of the whole catalog (no filter)', async () => {
    aggregate.mockResolvedValue({ _min: { priceCents: 2900 }, _max: { priceCents: 49900 } })

    await expect(findPriceSpan()).resolves.toEqual({ minCents: 2900, maxCents: 49900 })
    expect(aggregate).toHaveBeenCalledWith({
      _min: { priceCents: true },
      _max: { priceCents: true },
    })
  })

  it('gives null for an empty catalog, so the page hides the slider', async () => {
    aggregate.mockResolvedValue({ _min: { priceCents: null }, _max: { priceCents: null } })

    await expect(findPriceSpan()).resolves.toBeNull()
  })
})
