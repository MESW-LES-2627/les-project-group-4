import { expect, test } from '@playwright/test'

import { createRoom } from '../helpers'

test(
  'edits a room and the reloaded page shows the new dimensions',
  { tag: ['@US-04', '@AT-3'] },
  async ({ page, request }, testInfo) => {
    const room = await createRoom(request, testInfo, {
      widthCm: 320,
      lengthCm: 450,
    })

    await page.goto(`/rooms/${room.id}`)
    await expect(
      page.getByRole('heading', { level: 1, name: room.name }),
    ).toBeVisible()
    await expect(page.getByText('320 × 450 cm')).toBeVisible()

    await page.getByRole('button', { name: 'Edit room' }).click()
    await page.getByLabel('Width (cm)').fill('280')
    await page.getByLabel('Length (cm)').fill('390')
    await page.getByRole('button', { name: 'Save changes' }).click()

    // US-04: the dialog closes and the page shows what the server now has.
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByText('280 × 390 cm')).toBeVisible()

    // AT-3: reloading reads the edit back from Postgres, not from client state.
    await page.reload()
    await expect(page.getByText('280 × 390 cm')).toBeVisible()
  },
)
