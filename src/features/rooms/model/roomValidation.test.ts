import { describe, expect, it } from 'vitest'

import { MAX_INT } from '@/lib/validation'
import { ROOM_NAME_MAX } from '../schema'

import {
  isFormValid,
  mapServerFieldErrors,
  pickLocationError,
  toCreateRoomRequest,
  toRoomFormValues,
  toUpdateRoomRequest,
  validateDimension,
  validateField,
  validateForm,
  validateName,
} from './roomValidation'

const values = { name: ' Bedroom ', width: '300', length: '400' }

describe('validateName', () => {
  it('accepts a name with surrounding spaces', () => {
    expect(validateName(' Bedroom ')).toBeUndefined()
  })

  it.each([
    ['an empty name', ''],
    ['only spaces', '   '],
  ])('requires %s', (_label, value) => {
    expect(validateName(value)).toBe('Name is required')
  })

  it(`accepts a name of exactly ${ROOM_NAME_MAX} characters`, () => {
    expect(validateName('a'.repeat(ROOM_NAME_MAX))).toBeUndefined()
  })

  it(`rejects a name over ${ROOM_NAME_MAX} characters`, () => {
    expect(validateName('a'.repeat(ROOM_NAME_MAX + 1))).toBe(
      `Name must be at most ${ROOM_NAME_MAX} characters`,
    )
  })
})

describe('validateDimension', () => {
  it('accepts a positive whole number in centimetres', () => {
    expect(validateDimension('300', 'Width')).toBeUndefined()
  })

  it('ignores surrounding spaces', () => {
    expect(validateDimension(' 300 ', 'Width')).toBeUndefined()
  })

  it.each([
    ['an empty value', ''],
    ['only spaces', '  '],
  ])('requires a value for %s', (_label, value) => {
    expect(validateDimension(value, 'Length')).toBe('Length is required')
  })

  it.each(['abc', '1.5', '-5', '1e3', '+300'])('rejects %s as not a whole number', (value) => {
    expect(validateDimension(value, 'Width')).toBe('Width must be a positive whole number')
  })

  it('rejects zero', () => {
    expect(validateDimension('0', 'Width')).toBe('Width must be greater than 0')
  })

  it(`accepts the largest database integer (${MAX_INT})`, () => {
    expect(validateDimension(String(MAX_INT), 'Width')).toBeUndefined()
  })

  it('rejects a value above the database integer', () => {
    expect(validateDimension(String(MAX_INT + 1), 'Width')).toBe('Width is too large')
  })
})

describe('validateField', () => {
  it('applies the name rules to the name field', () => {
    expect(validateField('name', '')).toBe('Name is required')
  })

  it.each([
    ['width', 'Width'],
    ['length', 'Length'],
  ] as const)('labels the %s field "%s"', (field, label) => {
    expect(validateField(field, '0')).toBe(`${label} must be greater than 0`)
  })
})

describe('validateForm', () => {
  it('returns no errors when every field is valid', () => {
    expect(validateForm(values)).toEqual({})
  })

  it('collects every invalid field', () => {
    expect(validateForm({ name: ' ', width: '0', length: 'abc' })).toEqual({
      name: 'Name is required',
      width: 'Width must be greater than 0',
      length: 'Length must be a positive whole number',
    })
  })
})

describe('isFormValid', () => {
  it('is true when there are no field errors', () => {
    expect(isFormValid({})).toBe(true)
  })

  it('is false when any field has an error', () => {
    expect(isFormValid({ width: 'Width is required' })).toBe(false)
  })
})

describe('toCreateRoomRequest', () => {
  it('trims the name and turns the dimensions into numbers', () => {
    expect(toCreateRoomRequest(values)).toEqual({ name: 'Bedroom', widthCm: 300, lengthCm: 400 })
  })

  it('adds the chosen city', () => {
    expect(toCreateRoomRequest(values, { cityId: 1 })).toEqual({
      name: 'Bedroom',
      widthCm: 300,
      lengthCm: 400,
      cityId: 1,
    })
  })

  it('adds the browser coordinates', () => {
    expect(toCreateRoomRequest(values, { latitude: 41.15, longitude: -8.61 })).toMatchObject({
      latitude: 41.15,
      longitude: -8.61,
    })
  })

  it('returns null when the form is invalid, whatever the location', () => {
    expect(toCreateRoomRequest({ ...values, width: '0' }, { cityId: 1 })).toBeNull()
  })
})

describe('mapServerFieldErrors', () => {
  it('maps the server field names onto the form fields', () => {
    expect(
      mapServerFieldErrors({
        name: 'is required',
        widthCm: 'must be greater than 0',
        lengthCm: 'is too large',
      }),
    ).toEqual({
      name: 'is required',
      width: 'must be greater than 0',
      length: 'is too large',
    })
  })

  it('ignores fields the form does not have', () => {
    expect(mapServerFieldErrors({ id: 'must be a number', cityId: 'does not exist' })).toEqual({})
  })

  it('ignores empty messages', () => {
    expect(mapServerFieldErrors({ widthCm: '', lengthCm: '   ' })).toEqual({})
  })

  it('returns no errors for an empty map', () => {
    expect(mapServerFieldErrors({})).toEqual({})
  })
})

describe('server location errors (US-15)', () => {
  it('are not form fields, so mapServerFieldErrors leaves them out', () => {
    expect(mapServerFieldErrors({ cityId: 'does not exist' })).toEqual({})
  })

  it('turn an unknown city into a message for the location field', () => {
    expect(pickLocationError({ cityId: 'does not exist' })).toBe(
      'That city is no longer available. Choose another location.',
    )
  })

  it('keep any other city message', () => {
    expect(pickLocationError({ cityId: 'choose a city or your current location, not both' })).toBe(
      'Location: choose a city or your current location, not both.',
    )
  })

  it('turn rejected coordinates into a message for the location field', () => {
    expect(pickLocationError({ latitude: 'must be between -90 and 90' })).toMatch(
      /could not be saved/,
    )
    expect(pickLocationError({ longitude: 'is required with latitude' })).toMatch(
      /could not be saved/,
    )
  })

  it('prefers the city error when both the city and the coordinates failed', () => {
    expect(
      pickLocationError({ cityId: 'does not exist', latitude: 'must be between -90 and 90' }),
    ).toBe('That city is no longer available. Choose another location.')
  })

  it('ignores blank messages', () => {
    expect(pickLocationError({ cityId: '   ', latitude: '' })).toBeUndefined()
  })

  it('give nothing when only the name or dimensions failed', () => {
    expect(pickLocationError({ name: 'is required', widthCm: 'must be positive' })).toBeUndefined()
    expect(pickLocationError({})).toBeUndefined()
  })
})

describe('toRoomFormValues (US-04)', () => {
  it("turns a room's name and dimensions into form values", () => {
    expect(toRoomFormValues({ name: 'Bedroom', widthCm: 300, lengthCm: 400 })).toEqual({
      name: 'Bedroom',
      width: '300',
      length: '400',
    })
  })
})

describe('toUpdateRoomRequest (US-04)', () => {
  it('trims the name and turns the dimensions into numbers', () => {
    expect(toUpdateRoomRequest(values)).toEqual({
      name: 'Bedroom',
      widthCm: 300,
      lengthCm: 400,
    })
  })

  it('returns null when the form is invalid', () => {
    expect(toUpdateRoomRequest({ ...values, length: '0' })).toBeNull()
  })
})
