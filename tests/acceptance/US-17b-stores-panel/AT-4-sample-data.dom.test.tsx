import { within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { findStoreRows, renderRoomDetails, storesPanel, stubStoresApi } from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-4 — Sample data: the store list is labelled as sample data',
  { tags: ['acceptance', 'US-17b', 'AT-4'] },
  () => {
    it('shows the "Sample data" label with the list', async () => {
      stubStoresApi()
      renderRoomDetails()

      await findStoreRows()

      expect(within(storesPanel()).getByText('Sample data')).toBeInTheDocument()
    })
  },
)
