import { expect, test } from '@playwright/test'

import { createRoom } from '../helpers'

test(
  'saves the current plan as a layout and lists it after a reload',
  { tag: ['@US-13b', '@AT-5'] },
  async ({ page, request }, testInfo) => {
    const room = await createRoom(request, testInfo)
    const layoutName = `${room.name} layout`

    await page.goto(`/rooms/${room.id}`)
    await page
      .getByRole('button', { name: `Add Nordic 3-seat sofa to ${room.name}` })
      .click()
    await expect(page.getByRole('list', { name: 'Placed items' })).toBeVisible()

    await page.getByRole('button', { name: 'Save layout' }).click()
    await page.getByLabel('Layout name').fill(layoutName)
    await page.getByRole('button', { name: 'Save', exact: true }).click()

    // US-13b: the form closes and confirms the saved name.
    await expect(page.getByRole('status')).toContainText(`Saved “${layoutName}”.`)

    // AT-5: the plan that was on screen is the layout the page now lists.
    const openLayout = page.getByRole('button', { name: `Open ${layoutName}` })
    await expect(openLayout).toBeVisible()

    // The saved layout is server data, so it is still listed after a reload.
    await page.reload()
    await expect(
      page.getByRole('button', { name: `Open ${layoutName}` }),
    ).toBeVisible()
  },
)
