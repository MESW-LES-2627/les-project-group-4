import { expect, test } from '@playwright/test'

import { createRoom } from '../helpers'

test(
  'adds a catalog item to the plan and the running total',
  { tag: ['@US-09a', '@AT-1'] },
  async ({ page, request }, testInfo) => {
    const room = await createRoom(request, testInfo)

    await page.goto(`/rooms/${room.id}`)
    await page
      .getByRole('button', { name: `Add Nordic 3-seat sofa to ${room.name}` })
      .click()

    // US-09a: the item is listed with its stored size and price.
    const placedItems = page.getByRole('list', { name: 'Placed items' })
    await expect(placedItems).toBeVisible()
    await expect(placedItems.getByText('Nordic 3-seat sofa')).toBeVisible()
    await expect(placedItems.getByText('499,00 €')).toBeVisible()

    // US-12: the running total includes the item's price.
    await expect(page.getByText(/^Total\s*499,00\s€$/u)).toBeVisible()
  },
)
