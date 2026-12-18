import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  budgetField,
  budgetLine,
  openEditForm,
  renderRoomDetails,
  retype,
  room,
  router,
  sentBody,
  stubUpdateRoomApi,
} from './fixtures'

describe(
  'AT-1 — Set budget: a budget entered in Edit room is saved with the room',
  { tags: ['acceptance', 'US-12b', 'AT-1'] },
  () => {
    it('sends the budget in cents; the reloaded room shows it under the placed items', async () => {
      const fetchMock = stubUpdateRoomApi()
      const user = userEvent.setup()
      const { rerenderRoom } = renderRoomDetails()

      await openEditForm(user)
      expect(budgetField()).toHaveValue('')
      await retype(user, budgetField(), '600')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(sentBody(fetchMock)).toEqual({
        name: 'Living room',
        widthCm: 400,
        lengthCm: 300,
        budgetCents: 60000,
      })
      expect(router.refresh).toHaveBeenCalled()

      // router.refresh() renders the page again with the room from the database.
      rerenderRoom({ ...room, budgetCents: 60000 })
      expect(budgetLine()).toHaveTextContent(/^Budget 600,00 € · 600,00 € left$/)
    })

    it('opens pre-filled with the stored budget, cents included', async () => {
      const user = userEvent.setup()
      renderRoomDetails({ room: { ...room, budgetCents: 125050 } })

      await openEditForm(user)

      expect(budgetField()).toHaveValue('1250,50')
    })

    it('clearing the field sends null, which removes the budget', async () => {
      const fetchMock = stubUpdateRoomApi({ ...room, budgetCents: 60000 })
      const user = userEvent.setup()
      renderRoomDetails({ room: { ...room, budgetCents: 60000 } })

      await openEditForm(user)
      await retype(user, budgetField(), '')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(sentBody(fetchMock)).toMatchObject({ budgetCents: null })
    })

    it.each([
      ['abc', 'Enter a budget in euros, e.g. 500 or 499,99.'],
      ['0', 'Enter a budget above 0 €, or leave it empty for no budget.'],
      ['12,345', 'Enter a budget in euros, e.g. 500 or 499,99.'],
    ])('rejects %j: says why, focuses the field and sends nothing', async (text, message) => {
      const fetchMock = vi.spyOn(globalThis, 'fetch')
      const user = userEvent.setup()
      renderRoomDetails()

      await openEditForm(user)
      await retype(user, budgetField(), text)
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(fetchMock).not.toHaveBeenCalled()
      expect(budgetField()).toHaveAccessibleDescription(message)
      expect(budgetField()).toHaveAttribute('aria-invalid', 'true')
      expect(budgetField()).toHaveFocus()
    })

    it('shows the budget message once the field is left, before any submit', async () => {
      const user = userEvent.setup()
      renderRoomDetails()

      await openEditForm(user)
      await retype(user, budgetField(), 'abc')
      expect(budgetField()).not.toHaveAttribute('aria-invalid')
      await user.tab()

      expect(budgetField()).toHaveAccessibleDescription(
        'Enter a budget in euros, e.g. 500 or 499,99.',
      )
    })

    it('with a wrong width and a wrong budget, focus goes to the width first', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch')
      const user = userEvent.setup()
      renderRoomDetails()

      await openEditForm(user)
      await retype(user, screen.getByLabelText(/width/i), '0')
      await retype(user, budgetField(), 'abc')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(fetchMock).not.toHaveBeenCalled()
      expect(screen.getByLabelText(/width/i)).toHaveFocus()
      expect(budgetField()).toHaveAttribute('aria-invalid', 'true')
    })

    it('shows a budget the server rejects on the field, not as a general error', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        Response.json({ errors: { budgetCents: 'is too large' } }, { status: 400 }),
      )
      const user = userEvent.setup()
      renderRoomDetails()

      await openEditForm(user)
      await retype(user, budgetField(), '600')
      await user.click(screen.getByRole('button', { name: 'Save changes' }))

      expect(await screen.findByText('Budget is too large')).toBeInTheDocument()
      expect(budgetField()).toHaveAccessibleDescription('Budget is too large')
      expect(budgetField()).toHaveFocus()
      const form = screen.getByRole('form', { name: 'Edit room' })
      expect(within(form).queryByText('Could not save the room')).not.toBeInTheDocument()

      // Typing again clears the server's message.
      await user.type(budgetField(), '0')
      expect(budgetField()).not.toHaveAttribute('aria-invalid')
    })

    it('mentions the budget in the dialog', async () => {
      const user = userEvent.setup()
      renderRoomDetails()

      await openEditForm(user)

      expect(
        screen.getByText(
          'Change the name, the dimensions in centimetres, the budget in euros or the location.',
        ),
      ).toBeInTheDocument()
    })
  },
)
