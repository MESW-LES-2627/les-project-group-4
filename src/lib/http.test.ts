import { afterEach, describe, expect, it, vi } from 'vitest'

import { REQUEST_TIMEOUT_MS, request } from './http'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('request', () => {
  it('gives up on a request after REQUEST_TIMEOUT_MS', async () => {
    const limit = new AbortController().signal
    const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(limit)
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ id: 1 }))

    await request('/api/rooms/1', { method: 'GET' })

    expect(timeout).toHaveBeenCalledWith(REQUEST_TIMEOUT_MS)
    expect(fetchMock.mock.calls[0]![1]?.signal).toBe(limit)
  })

  it('cancels the request when the caller aborts its signal', async () => {
    const own = new AbortController()
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal!.reason))
        }),
    )

    const pending = request('/api/rooms/1', { method: 'GET', signal: own.signal })
    own.abort()

    expect(fetchMock.mock.calls[0]![1]?.signal?.aborted).toBe(true)
    expect(!(await pending).ok).toBe(true)
  })

  it('still gives up after REQUEST_TIMEOUT_MS when the caller passed a signal', async () => {
    vi.useFakeTimers()
    try {
      vi.spyOn(globalThis, 'fetch').mockImplementation(
        (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => reject(init.signal!.reason))
          }),
      )

      const pending = request('/api/rooms/1', {
        method: 'GET',
        signal: new AbortController().signal,
      })
      await vi.advanceTimersByTimeAsync(REQUEST_TIMEOUT_MS)

      expect(await pending).toEqual({
        ok: false,
        error: {
          status: 0,
          message: 'The server took too long to answer. Please try again.',
          fieldErrors: {},
        },
      })
    } finally {
      vi.useRealTimers()
    }
  })

  it('works in browsers without AbortSignal.any (Safari < 17.4, Firefox < 124, Chrome < 116)', async () => {
    const any = Object.getOwnPropertyDescriptor(AbortSignal, 'any')
    Object.defineProperty(AbortSignal, 'any', { value: undefined, configurable: true })
    try {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ id: 1 }))

      const result = await request('/api/rooms/1', {
        method: 'GET',
        signal: new AbortController().signal,
      })

      expect(result).toEqual({ ok: true, data: { id: 1 } })
    } finally {
      if (any !== undefined) Object.defineProperty(AbortSignal, 'any', any)
    }
  })

  it('reports a timeout as its own error, without throwing', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new DOMException('The operation timed out.', 'TimeoutError'),
    )

    expect(await request('/api/rooms/1', { method: 'GET' })).toEqual({
      ok: false,
      error: {
        status: 0,
        message: 'The server took too long to answer. Please try again.',
        fieldErrors: {},
      },
    })
  })

  it('reports a timeout while reading the body the same way', async () => {
    const response = Response.json({ id: 1 })
    vi.spyOn(response, 'text').mockRejectedValue(
      new DOMException('The operation timed out.', 'TimeoutError'),
    )
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(response)

    const result = await request('/api/rooms/1', { method: 'GET' })

    expect(result.ok).toBe(false)
    expect(!result.ok && result.error.message).toBe(
      'The server took too long to answer. Please try again.',
    )
  })

  it('reports any other failure to connect as unreachable', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('fetch failed'))

    const result = await request('/api/rooms/1', { method: 'GET' })

    expect(!result.ok && result.error).toEqual({
      status: 0,
      message: 'Could not reach the server. Check that the app is running.',
      fieldErrors: {},
    })
  })
})
