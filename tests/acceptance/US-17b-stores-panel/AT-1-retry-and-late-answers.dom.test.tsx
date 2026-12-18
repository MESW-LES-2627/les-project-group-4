import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { NearbyStoresResponse } from '@/features/stores/types'

import {
  desk,
  findStoreRows,
  modernaBraga,
  nordicPorto,
  portoAnswer,
  renderRoomDetails,
  room,
  sofa,
  storesPanel,
  waitPastDebounce,
} from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
})

/** The store names shown, in order. */
async function storeNames() {
  const rows = await findStoreRows()
  return rows.map((row) => within(row).getByText(/^(Nordic|Casa)/).textContent)
}

describe(
  'AT-1 — Stores: a failed or late answer never leaves the wrong stores, or none, on screen',
  { tags: ['acceptance', 'US-17b', 'AT-1'] },
  () => {
    it('shows the error with "Try again", and the stores once the retry succeeds', async () => {
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(Response.json({ error: 'boom' }, { status: 500 }))
        .mockResolvedValueOnce(Response.json(portoAnswer, { status: 200 }))
      const user = userEvent.setup()
      renderRoomDetails()

      const retry = await within(storesPanel()).findByRole('button', { name: 'Try again' })
      expect(storesPanel()).toHaveTextContent(
        'The server is unavailable right now. Please try again later.',
      )

      await user.click(retry)

      expect(await storeNames()).toEqual([
        'Nordic Home Porto',
        'Casa Moderna Braga',
        'Nordic Home Lisboa',
      ])
      expect(fetchMock).toHaveBeenCalledTimes(2)
      expect(within(storesPanel()).queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
    })

    it('ignores an older answer that arrives after the newer one', async () => {
      let answerFirst: (response: Response) => void = () => {}
      const onlySofaAnswer: NearbyStoresResponse = { location: { label: 'Porto' }, stores: [nordicPorto] }
      const sofaAndDeskAnswer: NearbyStoresResponse = {
        location: { label: 'Porto' },
        stores: [nordicPorto, modernaBraga],
      }
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        // The first request (sofa only) hangs until the test answers it.
        .mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)))
        .mockResolvedValueOnce(Response.json(sofaAndDeskAnswer, { status: 200 }))
      const { rerenderRoom } = renderRoomDetails(room, [sofa])
      await waitPastDebounce()
      expect(fetchMock).toHaveBeenCalledTimes(1)

      // A desk is added: a new request goes out and answers first.
      rerenderRoom(room, [sofa, desk])
      expect(await storeNames()).toEqual(['Nordic Home Porto', 'Casa Moderna Braga'])

      // The sofa-only answer arrives late: it must not replace the newer list.
      answerFirst(Response.json(onlySofaAnswer, { status: 200 }))
      await waitPastDebounce()

      expect(await storeNames()).toEqual(['Nordic Home Porto', 'Casa Moderna Braga'])
      expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    it('ends in the error state, not on "Looking for stores…", when the request cannot be sent', async () => {
      vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
        throw new TypeError('AbortSignal.any is not a function')
      })
      renderRoomDetails()

      expect(
        await within(storesPanel()).findByRole('button', { name: 'Try again' }),
      ).toBeInTheDocument()
      expect(screen.queryByText('Looking for stores…')).not.toBeInTheDocument()
    })

    it('loads the stores in a browser without AbortSignal.any', async () => {
      const any = Object.getOwnPropertyDescriptor(AbortSignal, 'any')
      Object.defineProperty(AbortSignal, 'any', { value: undefined, configurable: true })
      try {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(portoAnswer, { status: 200 }))
        renderRoomDetails()

        expect(await storeNames()).toHaveLength(3)
      } finally {
        if (any !== undefined) Object.defineProperty(AbortSignal, 'any', any)
      }
    })
  },
)
