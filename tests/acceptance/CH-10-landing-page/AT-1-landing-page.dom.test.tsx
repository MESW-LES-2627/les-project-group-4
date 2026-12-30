import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderLanding } from './fixtures'

describe(
  'AT-1 — Landing page at /: visitors stay on / and see the promise and entry links',
  { tags: ['acceptance', 'CH-10', 'AT-1'] },
  () => {
    it('shows the promise as the h1 and links to the room form and catalog', () => {
      renderLanding()

      const hero = screen.getByRole('region', {
        name: 'Plan your room before you buy.',
      })
      expect(
        within(hero).getByRole('heading', {
          level: 1,
          name: 'Plan your room before you buy.',
        }),
      ).toBeVisible()

      const createRoom = within(hero).getByRole('link', { name: 'Create a room' })
      expect(createRoom).toHaveAttribute('href', '/rooms/new')
      expect(createRoom).toBeVisible()

      const browseCatalog = within(hero).getByRole('link', { name: 'Browse catalog' })
      expect(browseCatalog).toHaveAttribute('href', '/catalog')
      expect(browseCatalog).toBeVisible()
    })
  },
)
