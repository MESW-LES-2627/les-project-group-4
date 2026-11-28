import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { saveLayoutOnPage, savedLayout } from '../save-layout'
import {
  editForm,
  openEditForm,
  renderRoomDetails,
  retype,
  room,
  router,
  sofa,
  stubUpdateRoomApi,
} from './fixtures'

afterEach(() => {
  vi.restoreAllMocks()
  router.refresh.mockReset()
})

const warning = '1 placed item would be outside the room (Sofa).'

describe(
  'AT-4 — Smaller-than-items warning: shrinking below a placed item warns before saving',
  { tags: ['acceptance', 'US-04', 'AT-4'] },
  () => {
    it('warns and sends nothing until "Save anyway"', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails({ placedItems: [sofa] })

      await openEditForm(user)
      await retype(user, /width/i, '150') // the sofa is 200 cm wide
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(screen.getByText(warning, { exact: false })).toBeInTheDocument()
      expect(fetchMock).not.toHaveBeenCalled()

      await user.click(screen.getByRole('button', { name: 'Save anyway' }))

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body))).toMatchObject({ widthCm: 150 })
      expect(router.refresh).toHaveBeenCalledTimes(1)
      expect(editForm()).not.toBeInTheDocument()
    })

    it('"Change dimensions" goes back to the form without saving', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails({ placedItems: [sofa] })

      await openEditForm(user)
      await retype(user, /width/i, '150')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))
      await user.click(screen.getByRole('button', { name: 'Change dimensions' }))

      expect(screen.queryByText(warning, { exact: false })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('also warns about a saved layout whose items would be outside', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails({
        layouts: [
          {
            id: 7,
            name: 'Cosy corner',
            itemCount: 1,
            updatedAt: '2026-11-20T10:00:00.000Z',
            items: [{ ...sofa, id: 11, catalogItemId: 4 }],
          },
        ],
      })

      await openEditForm(user)
      await retype(user, /width/i, '150')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(
        screen.getByText('1 saved layout has items that would be outside (Cosy corner).'),
      ).toBeInTheDocument()
      expect(fetchMock).not.toHaveBeenCalled()
    })

    it('also warns about a layout saved on the page, before the server list reloads', async () => {
      // The server saves the layout; the refreshed list never arrives in this test.
      const fetchMock = vi
        .spyOn(globalThis, 'fetch')
        .mockImplementation(async () =>
          Response.json(savedLayout(room.id, 9, 'Window seat', [sofa]), { status: 201 }),
        )
      const user = userEvent.setup()
      renderRoomDetails({ placedItems: [sofa] })

      await saveLayoutOnPage(user, 'Window seat')
      await openEditForm(user)
      await retype(user, /width/i, '150')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(
        screen.getByText('1 saved layout has items that would be outside (Window seat).'),
      ).toBeInTheDocument()
      // Only the save was sent: the room is not updated until "Save anyway".
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    it('does not warn again about an item that was already outside, for a rename', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      // An earlier "Save anyway" made the room 150 cm wide, so the 200 cm sofa is already outside.
      renderRoomDetails({ room: { ...room, widthCm: 150 }, placedItems: [sofa] })

      await openEditForm(user)
      await retype(user, /name/i, 'Guest room')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(screen.queryByText('Some items will not fit')).not.toBeInTheDocument()
      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body))).toMatchObject({
        name: 'Guest room',
        widthCm: 150,
      })
    })

    it('saves without a warning when every placed item still fits', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      renderRoomDetails({ placedItems: [sofa] })

      await openEditForm(user)
      await retype(user, /width/i, '250')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(screen.queryByText(warning, { exact: false })).not.toBeInTheDocument()
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  },
)
