import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AppHeader } from '@/components/layout/AppHeader'

describe(
  'AT-5 — Navigation: the logo points at / and the existing nav links stay in place',
  { tags: ['acceptance', 'CH-10', 'AT-5'] },
  () => {
    it('links the FurniMi logo to the landing page', () => {
      render(<AppHeader />)

      expect(screen.getByRole('link', { name: /furnimi/i })).toHaveAttribute('href', '/')
    })

    it('keeps the My rooms and Catalog nav links unchanged', () => {
      render(<AppHeader />)

      const nav = screen.getByRole('navigation', { name: 'Main' })
      const rooms = within(nav).getByRole('link', { name: 'My rooms' })
      const catalog = within(nav).getByRole('link', { name: 'Catalog' })

      expect(rooms).toHaveAttribute('href', '/rooms')
      expect(catalog).toHaveAttribute('href', '/catalog')
      expect(rooms.className).toContain('hover:text-foreground')
      expect(catalog.className).toContain('hover:text-foreground')
    })
  },
)
