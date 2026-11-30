import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  loadLastLocation,
  parseSavedLocation,
  readLastLocationRaw,
  saveLastLocation,
} from './lastLocation'

const STORAGE_KEY = 'furnimi:last-location'

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))

  return {
    data,
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      data.set(key, value)
    }),
    removeItem: vi.fn((key: string) => {
      data.delete(key)
    }),
  }
}

function stubWindow(storage: unknown) {
  vi.stubGlobal('window', { localStorage: storage })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('parseSavedLocation', () => {
  it('reads a saved city or saved coordinates', () => {
    expect(parseSavedLocation('{"cityId":1}')).toEqual({ cityId: 1 })
    expect(parseSavedLocation('{"latitude":41.15,"longitude":-8.61}')).toEqual({
      latitude: 41.15,
      longitude: -8.61,
    })
  })

  it.each([
    ['nothing saved', null],
    ['not JSON', '{ nope'],
    ['JSON null', 'null'],
    ['a bad city id', '{"cityId":-1}'],
    ['only a latitude', '{"latitude":41}'],
    ['only a longitude', '{"longitude":-8}'],
    ['a latitude out of range', '{"latitude":91,"longitude":0}'],
    ['a longitude out of range', '{"latitude":0,"longitude":181}'],
    ['a city and coordinates', '{"cityId":1,"latitude":41,"longitude":-8}'],
    ['a city id too big for the database', '{"cityId":2147483648}'],
    ['an unknown field', '{"cityId":1,"extra":true}'],
  ])('gives no location for %s', (_label, raw) => {
    expect(parseSavedLocation(raw)).toEqual({})
  })

  it('rounds saved coordinates like the API does', () => {
    expect(parseSavedLocation('{"latitude":41.157899,"longitude":-8.629101}')).toEqual({
      latitude: 41.158,
      longitude: -8.629,
    })
  })
})

describe('readLastLocationRaw', () => {
  it('reads the stored text for the last-location key', () => {
    const storage = fakeStorage({ [STORAGE_KEY]: '{"cityId":1}' })
    stubWindow(storage)

    expect(readLastLocationRaw()).toBe('{"cityId":1}')
    expect(storage.getItem).toHaveBeenCalledWith(STORAGE_KEY)
  })

  it('returns null when nothing was stored', () => {
    stubWindow(fakeStorage())

    expect(readLastLocationRaw()).toBeNull()
  })

  it('returns null when storage is unavailable', () => {
    expect(readLastLocationRaw()).toBeNull()
  })

  it('returns null instead of throwing when reading is blocked', () => {
    stubWindow({
      getItem: () => {
        throw new Error('storage is blocked')
      },
    })

    expect(readLastLocationRaw()).toBeNull()
  })
})

describe('loadLastLocation', () => {
  it('reads a valid saved location', () => {
    stubWindow(fakeStorage({ [STORAGE_KEY]: '{"cityId":1}' }))

    expect(loadLastLocation()).toEqual({ cityId: 1 })
  })

  it('gives no location for a tampered value', () => {
    stubWindow(fakeStorage({ [STORAGE_KEY]: '{"cityId":-1}' }))

    expect(loadLastLocation()).toEqual({})
  })

  it('gives no location when nothing is stored', () => {
    stubWindow(fakeStorage())

    expect(loadLastLocation()).toEqual({})
  })

  it('gives no location instead of throwing when storage is unavailable', () => {
    // Vitest runs in Node, where there is no window.localStorage.
    expect(loadLastLocation()).toEqual({})
  })
})

describe('saveLastLocation', () => {
  it('remembers a city', () => {
    const storage = fakeStorage()
    stubWindow(storage)

    saveLastLocation({ cityId: 1 })

    expect(storage.setItem).toHaveBeenCalledWith(STORAGE_KEY, '{"cityId":1}')
    expect(loadLastLocation()).toEqual({ cityId: 1 })
  })

  it('remembers browser coordinates', () => {
    const storage = fakeStorage()
    stubWindow(storage)

    saveLastLocation({ latitude: 41.15, longitude: -8.61 })

    expect(storage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      '{"latitude":41.15,"longitude":-8.61}',
    )
    expect(loadLastLocation()).toEqual({ latitude: 41.15, longitude: -8.61 })
  })

  it('clears the remembered location for a room without one', () => {
    const storage = fakeStorage({ [STORAGE_KEY]: '{"cityId":1}' })
    stubWindow(storage)

    saveLastLocation({})

    expect(storage.removeItem).toHaveBeenCalledWith(STORAGE_KEY)
    expect(storage.setItem).not.toHaveBeenCalled()
    expect(readLastLocationRaw()).toBeNull()
  })

  it('never throws when storage is unavailable', () => {
    expect(() => saveLastLocation({ cityId: 1 })).not.toThrow()
    expect(() => saveLastLocation({})).not.toThrow()
  })

  it('never throws when writing or clearing is blocked', () => {
    stubWindow({
      setItem: () => {
        throw new Error('storage is blocked')
      },
      removeItem: () => {
        throw new Error('storage is blocked')
      },
    })

    expect(() => saveLastLocation({ cityId: 1 })).not.toThrow()
    expect(() => saveLastLocation({})).not.toThrow()
  })
})
