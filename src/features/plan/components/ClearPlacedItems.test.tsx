// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { useDraftLayouts } from '@/features/plan/hooks/useDraftLayouts'
import type { PlacedItem } from '@/features/plan/model/layout'

import { ClearPlacedItems } from './ClearPlacedItems'
import { DraftLayoutsProvider } from './DraftLayoutsProvider'

// The file-level jsdom environment does not load vitest.setup.dom.ts.
afterEach(cleanup)

const ROOM_ID = 7

function placed(id: string): PlacedItem {
  return {
    id,
    catalogItemId: 1,
    name: `Item ${id}`,
    widthCm: 50,
    depthCm: 50,
    priceCents: 1000,
    xCm: 100,
    yCm: 100,
    rotationDeg: 0,
  }
}

/** The button as RoomDetails wires it: confirm empties this room's unsaved plan. */
function Harness({ initial }: { initial: PlacedItem[] }) {
  const { itemsFor, replaceItems } = useDraftLayouts()
  useEffect(() => replaceItems(ROOM_ID, initial), [initial, replaceItems])
  const items = itemsFor(ROOM_ID)
  return (
    <>
      <output data-testid="count">{items.length}</output>
      <ClearPlacedItems count={items.length} onConfirm={() => replaceItems(ROOM_ID, [])} />
    </>
  )
}

function renderWith(items: PlacedItem[]) {
  render(
    <DraftLayoutsProvider>
      <Harness initial={items} />
    </DraftLayoutsProvider>,
  )
}

describe('ClearPlacedItems', () => {
  it('empties the plan after the confirmation', async () => {
    const user = userEvent.setup()
    renderWith([placed('a'), placed('b'), placed('c')])

    await user.click(screen.getByRole('button', { name: 'Remove all' }))
    expect(screen.getByRole('alertdialog', { name: 'Remove all 3 items from the plan?' }))
      .toBeTruthy()
    // The dialog's own button has the same name as the trigger.
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Remove all' }))

    expect(screen.getByTestId('count').textContent).toBe('0')
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('keeps every item when the dialog is cancelled', async () => {
    const user = userEvent.setup()
    renderWith([placed('a'), placed('b')])

    await user.click(screen.getByRole('button', { name: 'Remove all' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByTestId('count').textContent).toBe('2')
  })

  it('says "the item" when there is only one', async () => {
    const user = userEvent.setup()
    renderWith([placed('a')])

    await user.click(screen.getByRole('button', { name: 'Remove all' }))

    expect(screen.getByRole('alertdialog', { name: 'Remove the item from the plan?' })).toBeTruthy()
  })

  it('is not shown when the plan is empty', () => {
    renderWith([])

    expect(screen.queryByRole('button', { name: 'Remove all' })).toBeNull()
  })
})

