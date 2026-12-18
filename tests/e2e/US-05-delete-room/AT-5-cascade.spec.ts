import { expect, test } from '@playwright/test'

import { createRoom, withDb } from '../helpers'

/** The layout and layout-item rows under a room, read outside the app. */
async function cascadeCounts(roomId: number) {
  return withDb(async (client) => {
    const layouts = await client.query<{ count: number }>(
      'SELECT count(*)::int AS count FROM layout WHERE room_id = $1',
      [roomId],
    )
    const items = await client.query<{ count: number }>(
      `SELECT count(*)::int AS count
         FROM layout_item li
         JOIN layout l ON l.id = li.layout_id
        WHERE l.room_id = $1`,
      [roomId],
    )

    return {
      layouts: layouts.rows[0]?.count ?? 0,
      items: items.rows[0]?.count ?? 0,
    }
  })
}

test(
  'deleting a room removes its saved layout and layout items',
  { tag: ['@US-05', '@AT-5'] },
  async ({ page, request }, testInfo) => {
    const room = await createRoom(request, testInfo)
    const layoutName = `${room.name} cascade`

    await page.goto(`/rooms/${room.id}`)
    await page
      .getByRole('button', { name: `Add Nordic 3-seat sofa to ${room.name}` })
      .click()
    await page.getByRole('button', { name: 'Save layout' }).click()
    await page.getByLabel('Layout name').fill(layoutName)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(
      page.getByRole('button', { name: `Open ${layoutName}` }),
    ).toBeVisible()

    // The saved layout and its item are real rows before the room is deleted.
    await expect.poll(() => cascadeCounts(room.id)).toEqual({
      layouts: 1,
      items: 1,
    })

    await page.getByRole('button', { name: 'Delete room' }).click()
    await expect(page.getByRole('alertdialog')).toBeVisible()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page).toHaveURL(/\/rooms$/)

    // AT-5: PostgreSQL removed both tables' rows through the foreign keys.
    await expect.poll(() => cascadeCounts(room.id)).toEqual({
      layouts: 0,
      items: 0,
    })
  },
)
