import 'server-only'

import { CITY_SELECT } from '@/features/locations/server/cities'
import { getDb } from '@/lib/db'

import type { CreateRoomInput, UpdateRoomInput } from '../schema'
import type { Room } from '../types'

// The room fields the API returns (see Room in features/rooms/types.ts).
// Shared by the rooms routes and pages so they all return the same shape.
export const ROOM_SELECT = {
  id: true,
  name: true,
  widthCm: true,
  lengthCm: true,
  // US-15: the location (a city, or the browser's coordinates).
  city: { select: CITY_SELECT },
  latitude: true,
  longitude: true,
  // US-12b: the room's budget in cents, or null.
  budgetCents: true,
} as const

/** US-02: every room, newest first. Used by GET /api/rooms and the /rooms page. */
export function findRooms(): Promise<Room[]> {
  return getDb().room.findMany({
    select: ROOM_SELECT,
    // id breaks ties between rooms created in the same millisecond.
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
}

/** US-03: one room, or null if it does not exist. Used by GET /api/rooms/[id] and the /rooms/[id] page. */
export function findRoomById(id: number): Promise<Room | null> {
  return getDb().room.findUnique({ where: { id }, select: ROOM_SELECT })
}

/** True when a room with this id exists. Used to answer 404 before touching its layouts. */
export async function roomExists(id: number): Promise<boolean> {
  const room = await getDb().room.findUnique({ where: { id }, select: { id: true } })
  return room !== null
}

/** US-01: creates a room with the validated input. Used by POST /api/rooms. */
export function createRoom(input: CreateRoomInput): Promise<Room> {
  return getDb().room.create({ data: input, select: ROOM_SELECT })
}

/**
 * US-05: deletes the room. Its saved layouts and their items go with it (ON DELETE CASCADE
 * on layout.room_id and layout_item.layout_id). False if the room does not exist.
 */
export async function deleteRoom(id: number): Promise<boolean> {
  const { count } = await getDb().room.deleteMany({ where: { id } })
  return count > 0
}

/**
 * US-04: saves the new name and dimensions; US-12b: and the budget when the body has one (null
 * removes it); US-04b: and the location when the body has one (all three columns, so a city
 * and coordinates never mix). The updated room, or null if it does not exist.
 */
export async function updateRoom(id: number, input: UpdateRoomInput): Promise<Room | null> {
  const { location, ...fields } = input
  const { count } = await getDb().room.updateMany({
    where: { id },
    data: { ...fields, ...location },
  })
  return count > 0 ? findRoomById(id) : null
}
