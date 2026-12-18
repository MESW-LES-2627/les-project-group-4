import { expect, test } from '@playwright/test'

import { createRoom } from '../helpers'

test(
  'deletes a room and it stays gone after a reload',
  { tag: ['@US-05', '@AT-4'] },
  async ({ page, request }, testInfo) => {
    const room = await createRoom(request, testInfo)

    await page.goto(`/rooms/${room.id}`)
    await expect(
      page.getByRole('heading', { level: 1, name: room.name }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Delete room' }).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()

    // US-05: the room page is replaced by the list.
    await expect(page).toHaveURL(/\/rooms$/)
    await expect(
      page.getByRole('heading', { level: 2, name: room.name }),
    ).toHaveCount(0)

    // AT-4: reloading the list reads the deletion back from Postgres.
    await page.reload()
    await expect(
      page.getByRole('heading', { level: 2, name: room.name }),
    ).toHaveCount(0)

    // The old address no longer opens the room either.
    await page.goto(`/rooms/${room.id}`)
    await expect(
      page.getByRole('heading', { name: 'Room not found' }),
    ).toBeVisible()
  },
)
