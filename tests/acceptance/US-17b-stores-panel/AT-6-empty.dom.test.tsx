import { within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { renderRoomDetails, room, storesPanel, stubStoresApi, waitPastDebounce } from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-6 — Empty: an empty plan, or items no store sells, say so',
  { tags: ['acceptance', 'US-17b', 'AT-6'] },
  () => {
    it('asks for items when the plan is empty, without a request', async () => {
      const fetchMock = stubStoresApi()
      renderRoomDetails(room, [])

      expect(
        within(storesPanel()).getByText('Add items to the plan to see stores.'),
      ).toBeInTheDocument()
      await waitPastDebounce()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('says no store sells the items when the API finds none', async () => {
      stubStoresApi({ location: { label: 'Porto' }, stores: [] })
      renderRoomDetails()

      expect(
        await within(storesPanel()).findByText('No store sells these items.'),
      ).toBeInTheDocument()
      expect(within(storesPanel()).queryByRole('list')).not.toBeInTheDocument()
    })
  },
)
