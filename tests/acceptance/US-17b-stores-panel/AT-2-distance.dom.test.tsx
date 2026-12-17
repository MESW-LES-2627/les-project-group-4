import { within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { findStoreRows, lisboa, portoAnswer, renderRoomDetails, room, stubStoresApi } from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

describe(
  'AT-2 — Distance: each store shows its distance, nearest first',
  { tags: ['acceptance', 'US-17b', 'AT-2'] },
  () => {
    it('keeps the API order (nearest first) and shows each distance', async () => {
      stubStoresApi()
      renderRoomDetails()

      const rows = await findStoreRows()

      expect(rows.map((row) => within(row).getByText(/ km$/).textContent)).toEqual([
        '0.8 km',
        '45 km',
        '274 km',
      ])
      expect(within(rows[0]!).getByText('Nordic Home Porto')).toBeInTheDocument()
      expect(within(rows[2]!).getByText('Nordic Home Lisboa')).toBeInTheDocument()
    })

    it('says where the distance is measured from', async () => {
      stubStoresApi()
      renderRoomDetails()

      await findStoreRows()

      expect(document.body).toHaveTextContent('Nearest to Porto first.')
    })

    it("says \"the room's location\" for GPS coordinates instead of \"Current location\"", async () => {
      stubStoresApi({ ...portoAnswer, location: { label: 'Current location' } })
      renderRoomDetails({ ...room, city: null, latitude: 41.17, longitude: -8.6 })

      await findStoreRows()

      expect(document.body).toHaveTextContent("Nearest to the room's location first.")
    })

    it('asks again when the room location changes', async () => {
      const fetchMock = stubStoresApi()
      const { rerenderRoom, findByText } = renderRoomDetails()
      await findStoreRows()

      fetchMock.mockImplementation(async () =>
        Response.json({ ...portoAnswer, location: { label: 'Lisboa' } }, { status: 200 }),
      )
      rerenderRoom({ ...room, city: lisboa })

      expect(await findByText('Nearest to Lisboa first.')).toBeInTheDocument()
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })
  },
)
