import { afterEach, describe, expect, it, vi } from 'vitest'

import { LOCAL_DATABASE_URL, resolveDatabaseUrl } from './env'

const REMOTE_URL =
  'postgresql://user:secret@aws-0-eu-central-1.pooler.supabase.com:6543/postgres'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('resolveDatabaseUrl', () => {
  it('uses DATABASE_URL when it is set', () => {
    expect(resolveDatabaseUrl({ DATABASE_URL: REMOTE_URL, NODE_ENV: 'production' })).toBe(REMOTE_URL)
  })

  it('falls back to the docker-compose database outside production', () => {
    expect(resolveDatabaseUrl({ NODE_ENV: 'development' })).toBe(LOCAL_DATABASE_URL)
    expect(resolveDatabaseUrl({ NODE_ENV: 'test' })).toBe(LOCAL_DATABASE_URL)
    expect(resolveDatabaseUrl({})).toBe(LOCAL_DATABASE_URL)
  })

  it('fails loudly in production when DATABASE_URL is missing', () => {
    expect(() => resolveDatabaseUrl({ NODE_ENV: 'production' })).toThrow(/DATABASE_URL is not set/)
    expect(() => resolveDatabaseUrl({ NODE_ENV: 'production' })).toThrow(/Supabase transaction pooler/)
  })

  it('treats an empty DATABASE_URL as missing', () => {
    expect(resolveDatabaseUrl({ DATABASE_URL: '', NODE_ENV: 'development' })).toBe(
      LOCAL_DATABASE_URL,
    )
    expect(() => resolveDatabaseUrl({ DATABASE_URL: '', NODE_ENV: 'production' })).toThrow(
      /DATABASE_URL is not set/,
    )
  })

  it('does not leak the local connection string in the production error', () => {
    expect(() => resolveDatabaseUrl({ NODE_ENV: 'production' })).not.toThrow(LOCAL_DATABASE_URL)
  })

  it('reads process.env by default', () => {
    vi.stubEnv('DATABASE_URL', REMOTE_URL)

    expect(resolveDatabaseUrl()).toBe(REMOTE_URL)
  })

  it('treats an empty process.env DATABASE_URL as missing', () => {
    vi.stubEnv('DATABASE_URL', '')

    expect(resolveDatabaseUrl()).toBe(LOCAL_DATABASE_URL)
  })

  it('falls back to the local database when process.env has no URL', () => {
    vi.stubEnv('DATABASE_URL', undefined)

    expect(resolveDatabaseUrl()).toBe(LOCAL_DATABASE_URL)
  })
})
