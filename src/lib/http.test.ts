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

  it('keeps a signal the caller passed', async () => {
    const own = new AbortController().signal
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ id: 1 }))

    await request('/api/rooms/1', { method: 'GET', signal: own })

    expect(fetchMock.mock.calls[0]![1]?.signal).toBe(own)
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
