import { z } from 'zod'

import { idSchema } from '@/lib/validation'

/**
 * US-15: decimals kept from the browser's coordinates. 3 decimals is about 110 m: enough
 * for "stores near me" (US-17), without storing (and serving, since GET /api/rooms has no
 * login) where the user was to the metre.
 */
export const COORDINATE_DECIMALS = 3

/** Rounds a coordinate to COORDINATE_DECIMALS, never returning -0. */
export function roundCoordinate(value: number): number {
  const factor = 10 ** COORDINATE_DECIMALS
  return Math.round(value * factor) / factor + 0
}

// US-15: browser coordinates in decimal degrees. z.number() already rejects NaN and Infinity.
// The range is checked on the exact value, then the value is rounded before it is saved.
const latitudeSchema = z
  .number({ error: 'must be a number' })
  .min(-90, { error: 'must be between -90 and 90' })
  .max(90, { error: 'must be between -90 and 90' })
  .transform(roundCoordinate)

const longitudeSchema = z
  .number({ error: 'must be a number' })
  .min(-180, { error: 'must be between -180 and 180' })
  .max(180, { error: 'must be between -180 and 180' })
  .transform(roundCoordinate)

// US-15: the optional location fields, shared by createRoomSchema and roomLocationSchema.
export const locationFields = {
  cityId: idSchema.optional(),
  latitude: latitudeSchema.optional(),
  longitude: longitudeSchema.optional(),
}

// US-04b: the same fields for an edit, where null also means "no location".
export const locationUpdateFields = {
  cityId: idSchema.nullable().optional(),
  latitude: latitudeSchema.nullable().optional(),
  longitude: longitudeSchema.nullable().optional(),
}

/** US-04b: an edit's location fields, as sent (null removes, left out keeps). */
export interface LocationUpdateInput {
  cityId?: number | null
  latitude?: number | null
  longitude?: number | null
}

/** US-04b: the location columns an edit writes. All three, so a city and coordinates never mix. */
export interface LocationUpdate {
  cityId: number | null
  latitude: number | null
  longitude: number | null
}

/**
 * US-04b: checkLocation for an edit. A null field counts as not sent, so "latitude without a
 * longitude" and "a city and coordinates together" are rejected the same way as on create.
 */
export function checkLocationUpdate(location: LocationUpdateInput, ctx: z.RefinementCtx) {
  checkLocation(
    {
      cityId: location.cityId ?? undefined,
      latitude: location.latitude ?? undefined,
      longitude: location.longitude ?? undefined,
    },
    ctx,
  )
}

/**
 * US-04b: what an edit does to the stored location. None of the three fields sent: keep it
 * (undefined, nothing is written, AT-5). Any of them sent: the location is replaced by exactly
 * what was sent, and the fields left out or null become null, so a new city clears the old
 * coordinates and the other way round (AT-3), and three nulls remove it (AT-4).
 * Call it after checkLocationUpdate, so the result is a city, a pair of coordinates or nothing.
 */
export function toLocationUpdate(location: LocationUpdateInput): LocationUpdate | undefined {
  const { cityId, latitude, longitude } = location
  if (cityId === undefined && latitude === undefined && longitude === undefined) {
    return undefined
  }
  return { cityId: cityId ?? null, latitude: latitude ?? null, longitude: longitude ?? null }
}

/** US-15: a `cityId`, or `latitude` + `longitude` together, never both (the DB checks it too). */
export function checkLocation(
  location: { cityId?: number; latitude?: number; longitude?: number },
  ctx: z.RefinementCtx,
) {
  const hasLatitude = location.latitude !== undefined
  const hasLongitude = location.longitude !== undefined
  if (hasLatitude && !hasLongitude) {
    ctx.addIssue({ code: 'custom', path: ['longitude'], message: 'is required with latitude' })
  }
  if (hasLongitude && !hasLatitude) {
    ctx.addIssue({ code: 'custom', path: ['latitude'], message: 'is required with longitude' })
  }
  if (location.cityId !== undefined && (hasLatitude || hasLongitude)) {
    ctx.addIssue({
      code: 'custom',
      path: ['cityId'],
      message: 'choose a city or your current location, not both',
    })
  }
}

/**
 * US-15: just the location, with the same rules as POST /api/rooms. The create-room form uses
 * it for the location it remembers in the browser (AT-5), so both can never drift apart.
 */
export const roomLocationSchema = z.object(locationFields).strict().superRefine(checkLocation)

/** US-15: an empty object (no location), a city, or browser coordinates. */
export type RoomLocationInput = z.input<typeof roomLocationSchema>
