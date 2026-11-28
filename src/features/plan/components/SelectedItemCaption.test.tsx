// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { PlacedItem } from '@/features/plan/model/layout'

import { SelectedItemCaption } from './SelectedItemCaption'

// The file-level jsdom environment does not load vitest.setup.dom.ts.
afterEach(cleanup)

const sofa: PlacedItem = {
  id: 'sofa-1',
  catalogItemId: 12,
  name: 'Sofa',
  widthCm: 100,
  depthCm: 50,
  priceCents: 49900,
  xCm: 150,
  yCm: 100,
  rotationDeg: 0,
}

describe('SelectedItemCaption', () => {
  it('rotates the selected item from the keyboard', async () => {
    const onRotate = vi.fn()
    const user = userEvent.setup()
    render(<SelectedItemCaption item={sofa} onRotate={onRotate} />)

    await user.tab()
    const button = screen.getByRole('button', { name: 'Rotate 90°' })
    expect(document.activeElement).toBe(button)

    await user.keyboard('{Enter}')

    expect(onRotate).toHaveBeenCalledWith('sofa-1')
  })

  it('hides the button when no rotate handler is given', () => {
    render(<SelectedItemCaption item={sofa} />)

    expect(screen.queryByRole('button')).toBeNull()
  })
})
