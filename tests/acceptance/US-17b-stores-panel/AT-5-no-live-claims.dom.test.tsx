import { within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { findStoreRows, renderRoomDetails, storesPanel, stubStoresApi } from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-5 — No live claims: the list shows no stock, price, map or route',
  { tags: ['acceptance', 'US-17b', 'AT-5'] },
  () => {
    it('has no stock, price, map or route text, and no links', async () => {
      stubStoresApi()
      renderRoomDetails()

      await findStoreRows()
      const panel = storesPanel()

      expect(panel).not.toHaveTextContent(/stock|price|€|map|route|directions/i)
      expect(within(panel).queryAllByRole('link')).toEqual([])
      expect(within(panel).queryAllByRole('img')).toEqual([])
    })
  },
)
