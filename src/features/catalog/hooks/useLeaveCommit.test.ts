// @vitest-environment jsdom

import { cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RELEASE_WAIT_MS, useLeaveCommit } from './useLeaveCommit'

// US-08b (third review of #91): when the price filter's "apply on leaving" runs.
// The file-level jsdom environment does not load vitest.setup.dom.ts.
afterEach(cleanup)

beforeEach(() => {
  vi.useFakeTimers()
  document.body.innerHTML = '<a href="/rooms" id="link">Rooms</a><input id="box" type="checkbox" />'
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function pointer(type: 'pointerdown' | 'pointerup' | 'pointercancel' | 'click', id: string) {
  document.getElementById(id)!.dispatchEvent(new MouseEvent(type, { bubbles: true }))
}

describe('useLeaveCommit', () => {
  it('applies at once when no pointer is pressed (Tab, Enter)', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useLeaveCommit(commit))

    result.current()

    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('mouse: focus leaves on press -> applies only after the click of that press', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useLeaveCommit(commit))

    pointer('pointerdown', 'box')
    result.current()
    pointer('pointerup', 'box')
    expect(commit).not.toHaveBeenCalled()

    pointer('click', 'box')
    expect(commit).not.toHaveBeenCalled() // the checkbox's own click handler runs first
    vi.advanceTimersByTime(0)
    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('touch: focus leaves after the finger is lifted -> still waits for the click', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useLeaveCommit(commit))

    pointer('pointerdown', 'box')
    pointer('pointerup', 'box')
    result.current()
    expect(commit).not.toHaveBeenCalled()

    pointer('click', 'box')
    vi.advanceTimersByTime(0)
    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('a release with no click (e.g. dragged off) applies after RELEASE_WAIT_MS', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useLeaveCommit(commit))

    pointer('pointerdown', 'box')
    result.current()
    pointer('pointerup', 'box')
    vi.advanceTimersByTime(RELEASE_WAIT_MS - 1)
    expect(commit).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    vi.runOnlyPendingTimers()
    expect(commit).toHaveBeenCalledTimes(1)
  })

  it('uses the commit of the latest render (a click in between, e.g. Clear, wins)', () => {
    const first = vi.fn()
    const latest = vi.fn()
    const { result, rerender } = renderHook(({ commit }) => useLeaveCommit(commit), {
      initialProps: { commit: first },
    })

    pointer('pointerdown', 'box')
    result.current()
    rerender({ commit: latest })
    pointer('pointerup', 'box')
    pointer('click', 'box')
    vi.runAllTimers()

    expect(first).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledTimes(1)
  })

  it('never applies for a press on a link: the link leaves the page with the typed range', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useLeaveCommit(commit))

    pointer('pointerdown', 'link')
    result.current()
    pointer('pointerup', 'link')
    pointer('click', 'link')
    vi.runAllTimers()

    expect(commit).not.toHaveBeenCalled()
  })

  it('stops listening when the filter unmounts', () => {
    const remove = vi.spyOn(document, 'removeEventListener')
    const { unmount } = renderHook(() => useLeaveCommit(vi.fn()))

    unmount()

    expect(remove.mock.calls.map(([type]) => type)).toEqual(
      expect.arrayContaining(['pointerdown', 'pointerup', 'pointercancel', 'click']),
    )
  })
})
