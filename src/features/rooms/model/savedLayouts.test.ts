import { describe, expect, it } from 'vitest'

import type { LayoutDetails, LayoutSummary } from '../types'
import type { ApiError } from '@/lib/http'
import {
  describeOpenError,
  formatItemCount,
  isAlreadyDeleted,
  LAYOUT_NOT_FOUND_MESSAGE,
  needsReplaceConfirmation,
  savedConfirmation,
  toDraftItems,
  toLayoutWithItems,
  visibleLayouts,
  withSavedLayouts,
} from '@/features/rooms/model/savedLayouts'

const cosy: LayoutSummary = { id: 1, name: 'Cosy corner', itemCount: 3, updatedAt: '2026-11-12T10:00:00.000Z' }
const office: LayoutSummary = { id: 2, name: 'Office', itemCount: 1, updatedAt: '2026-11-12T11:00:00.000Z' }

function apiError(status: number): ApiError {
  return { status, message: 'message', fieldErrors: {} }
}

describe('formatItemCount', () => {
  it.each([
    [0, '0 items'],
    [1, '1 item'],
    [2, '2 items'],
  ])('formats %i as %j', (count, text) => {
    expect(formatItemCount(count)).toBe(text)
  })
})

describe('visibleLayouts', () => {
  it('keeps every layout when none was deleted', () => {
    expect(visibleLayouts([cosy, office], new Set())).toEqual([cosy, office])
  })

  it('hides the deleted layouts and keeps the order of the rest', () => {
    expect(visibleLayouts([cosy, office], new Set([1]))).toEqual([office])
  })

  it('ignores deleted ids that are not in the list', () => {
    expect(visibleLayouts([cosy], new Set([99]))).toEqual([cosy])
  })
})

describe('toLayoutWithItems', () => {
  it('lists a saved layout with its items and their count', () => {
    const item = {
      id: 5,
      catalogItemId: 4,
      name: 'Sofa',
      widthCm: 200,
      depthCm: 90,
      priceCents: 49900,
      xCm: 100,
      yCm: 45,
      rotationDeg: 0,
    }
    const saved: LayoutDetails = {
      id: 9,
      roomId: 3,
      name: 'Window seat',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
      items: [item],
    }

    expect(toLayoutWithItems(saved)).toEqual({
      id: 9,
      name: 'Window seat',
      itemCount: 1,
      updatedAt: '2026-11-28T10:00:00.000Z',
      items: [item],
    })
  })
})

describe('withSavedLayouts', () => {
  const nook: LayoutSummary = { id: 3, name: 'Nook', itemCount: 2, updatedAt: '2026-11-12T12:00:00.000Z' }

  it('adds a layout saved on the page that the server list does not have yet, in name order', () => {
    expect(withSavedLayouts([cosy, office], [nook])).toEqual([cosy, nook, office])
  })

  it('uses the server copy once the server list has the layout', () => {
    const stale = { ...office, itemCount: 99 }

    expect(withSavedLayouts([cosy, office], [stale])).toEqual([cosy, office])
  })

  it('returns the server list unchanged when nothing was saved on the page', () => {
    expect(withSavedLayouts([office, cosy], [])).toEqual([office, cosy])
  })
})

describe('savedConfirmation', () => {
  it('is null when nothing was saved', () => {
    expect(savedConfirmation(null, [cosy])).toBeNull()
  })

  it('names the saved layout while it is in the list', () => {
    expect(savedConfirmation({ id: 1, name: 'Cosy corner' }, [cosy, office])).toBe('Cosy corner')
  })

  it('is null once the saved layout was deleted', () => {
    expect(savedConfirmation({ id: 1, name: 'Cosy corner' }, [office])).toBeNull()
  })
})

describe('isAlreadyDeleted', () => {
  it('treats 404 as already deleted', () => {
    expect(isAlreadyDeleted(apiError(404))).toBe(true)
  })

  it.each([0, 400, 500])('keeps the layout for status %i', (status) => {
    expect(isAlreadyDeleted(apiError(status))).toBe(false)
  })
})

describe('toDraftItems', () => {
  const empty: LayoutDetails = {
    id: 7,
    roomId: 1,
    name: 'Empty',
    createdAt: '2026-11-12T10:00:00.000Z',
    updatedAt: '2026-11-12T10:00:00.000Z',
    items: [],
  }

  it('turns an empty layout into an empty plan', () => {
    expect(toDraftItems(empty)).toEqual([])
  })

  it('gives each item a different id, even for the same catalog item', () => {
    const sofa = {
      catalogItemId: 3,
      name: 'Sofa',
      widthCm: 200,
      depthCm: 90,
      priceCents: 49900,
      xCm: 100,
      yCm: 45,
      rotationDeg: 0,
    }
    const items = toDraftItems({ ...empty, items: [{ id: 1, ...sofa }, { id: 2, ...sofa }] })
    expect(new Set(items.map((item) => item.id)).size).toBe(2)
  })
})

describe('needsReplaceConfirmation', () => {
  it('does not ask when the plan is empty', () => {
    expect(needsReplaceConfirmation([])).toBe(false)
  })
})

describe('describeOpenError', () => {
  it('treats a 404 as a missing layout', () => {
    expect(describeOpenError(apiError(404))).toEqual({ message: LAYOUT_NOT_FOUND_MESSAGE, missing: true })
  })

  it.each([0, 500])('keeps the API message for status %i', (status) => {
    expect(describeOpenError(apiError(status))).toEqual({ message: 'message', missing: false })
  })
})
