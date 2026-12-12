import { expect, test } from '@playwright/test'

import { roomName } from '../helpers'

test(
  'creates a room from the form and lists it after a reload',
  { tag: ['@US-01', '@AT-5'] },
  async ({ page }, testInfo) => {
    const name = roomName(testInfo)

    await page.goto('/rooms/new')
    await page.getByLabel('Room name').fill(name)
    await page.getByLabel('Width (cm)').fill('320')
    await page.getByLabel('Length (cm)').fill('450')
    await page.getByRole('button', { name: 'Create room' }).click()

    // US-01: the confirmation replaces the form and echoes what was saved.
    await expect(
      page.getByRole('heading', { name: 'Room created' }),
    ).toBeVisible()
    await expect(page.getByText(name, { exact: true })).toBeVisible()

    // The rooms list is server-rendered, so this reads the row back from Postgres.
    await page.goto('/rooms')
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible()
  },
)
