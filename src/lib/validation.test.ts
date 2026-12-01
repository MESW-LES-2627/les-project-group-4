import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { idSchema, MAX_INT, toFieldErrors } from './validation'

describe('MAX_INT', () => {
  it('is the largest value a Postgres INTEGER can store', () => {
    expect(MAX_INT).toBe(2_147_483_647)
  })
})

describe('idSchema', () => {
  it.each([1, 42, MAX_INT])('accepts the positive whole number %i', (id) => {
    expect(idSchema.safeParse(id)).toEqual({ success: true, data: id })
  })

  it.each([0, -1])('rejects %i as not positive', (id) => {
    const result = idSchema.safeParse(id)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('must be greater than 0')
    }
  })

  it.each([1.5, Number.NaN, Number.POSITIVE_INFINITY])('rejects %s as not a whole number', (id) => {
    const result = idSchema.safeParse(id)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('must be a whole number')
    }
  })

  it('rejects a value above the database integer', () => {
    const result = idSchema.safeParse(MAX_INT + 1)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('is too large')
    }
  })

  it.each(['1', null, undefined, {}, []])('rejects the non-number %s', (id) => {
    expect(idSchema.safeParse(id).success).toBe(false)
  })
})

describe('toFieldErrors', () => {
  it('returns one message per field', () => {
    const schema = z.object({
      name: z.string({ error: 'is required' }),
      widthCm: z.number({ error: 'must be a number' }),
    })

    const result = schema.safeParse({})

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({
        name: 'is required',
        widthCm: 'must be a number',
      })
    }
  })

  it('keeps the first message when a field has several', () => {
    const schema = z.object({ widthCm: z.unknown() }).superRefine((_value, ctx) => {
      ctx.addIssue({
        code: 'custom',
        path: ['widthCm'],
        message: 'must be a whole number',
      })
      ctx.addIssue({
        code: 'custom',
        path: ['widthCm'],
        message: 'must be greater than 0',
      })
    })

    const result = schema.safeParse({ widthCm: 0 })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({ widthCm: 'must be a whole number' })
    }
  })

  it('maps an issue without a path to "body"', () => {
    const result = z.string({ error: 'must be a string' }).safeParse(42)

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({ body: 'must be a string' })
    }
  })

  it('uses the first path segment for nested fields', () => {
    const schema = z.object({
      room: z.object({ widthCm: z.number({ error: 'must be a number' }) }),
    })

    const result = schema.safeParse({ room: { widthCm: 'wide' } })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({ room: 'must be a number' })
    }
  })

  it('uses the list name for an item inside a list', () => {
    const schema = z.object({ items: z.array(z.number({ error: 'must be a number' })) })

    const result = schema.safeParse({ items: ['sofa'] })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(toFieldErrors(result.error)).toEqual({ items: 'must be a number' })
    }
  })

  it('returns an empty map when there are no issues', () => {
    expect(toFieldErrors(new z.ZodError([]))).toEqual({})
  })
})
