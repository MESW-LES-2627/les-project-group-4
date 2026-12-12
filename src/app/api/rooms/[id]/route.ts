import { ROOM_NOT_FOUND, serverError, validationError } from '@/app/api/response'
import { cityExists } from '@/features/locations/server/cities'
import { roomIdSchema, updateRoomSchema } from '@/features/rooms/schema'
import { deleteRoom, findRoomById, updateRoom } from '@/features/rooms/server/rooms'
import { toFieldErrors } from '@/lib/validation'

type Context = { params: Promise<{ id: string }> }

/** The room id from the URL, or the 400 response for a malformed one. */
async function parseRoomId(params: Context['params']): Promise<number | Response> {
  const { id } = await params
  const parsed = roomIdSchema.safeParse(id)
  if (!parsed.success) {
    return validationError({ id: parsed.error.issues[0].message })
  }
  return parsed.data
}

/** US-03: one room. 200 with the room, 400 for a malformed id, 404 if it does not exist, 500 if the database fails. */
export async function GET(_request: Request, { params }: Context) {
  const id = await parseRoomId(params)
  if (id instanceof Response) return id

  try {
    const room = await findRoomById(id)
    if (room === null) {
      return Response.json(ROOM_NOT_FOUND, { status: 404 })
    }
    return Response.json(room)
  } catch (error) {
    return serverError(
      'Failed to load room',
      'Could not load the room. Please try again later.',
      error,
    )
  }
}

/**
 * US-04: edits a room's name and dimensions, with the same validation as create.
 * US-12b: and its budget (budgetCents: whole cents above 0, null to remove it, left out to
 * keep it).
 * US-04b: and its location (cityId, or latitude + longitude; null to remove it, left out to
 * keep it), with the same rules as POST /api/rooms, including 400 for an unknown city.
 * 200 with the updated room, 400 for a malformed id or invalid body, 404 if it does not exist,
 * 500 if the database fails.
 */
export async function PATCH(request: Request, { params }: Context) {
  const id = await parseRoomId(params)
  if (id instanceof Response) return id

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return validationError({ body: 'must be valid JSON' })
  }

  const parsed = updateRoomSchema.safeParse(body)
  if (!parsed.success) {
    return validationError(toFieldErrors(parsed.error))
  }

  try {
    // US-04b AT-6: an unknown city is the client's mistake (400), like on create.
    const cityId = parsed.data.location?.cityId
    if (typeof cityId === 'number' && !(await cityExists(cityId))) {
      return validationError({ cityId: 'does not exist' })
    }

    const room = await updateRoom(id, parsed.data)
    if (room === null) {
      return Response.json(ROOM_NOT_FOUND, { status: 404 })
    }
    return Response.json(room)
  } catch (error) {
    return serverError(
      'Failed to update room',
      'Could not save the room. Please try again later.',
      error,
    )
  }
}

/**
 * US-05: deletes a room, with its saved layouts and their items (ON DELETE CASCADE).
 * 204 with no body, 400 for a malformed id, 404 if it does not exist, 500 if the database fails.
 */
export async function DELETE(_request: Request, { params }: Context) {
  const id = await parseRoomId(params)
  if (id instanceof Response) return id

  try {
    if (!(await deleteRoom(id))) {
      return Response.json(ROOM_NOT_FOUND, { status: 404 })
    }
    return new Response(null, { status: 204 })
  } catch (error) {
    return serverError(
      'Failed to delete room',
      'Could not delete the room. Please try again later.',
      error,
    )
  }
}
