// Generic HTTP plumbing shared by every feature's API client.
// Feature-specific endpoint functions belong in src/features/<feature>/api.ts.

/** Body returned by the API with 400 Bad Request (and 409 Conflict for a duplicate layout name). */
export interface ValidationErrorBody {
  errors: Record<string, string>
}

/** The one error shape the UI ever has to handle. */
export interface ApiError {
  /** HTTP status code, or 0 when the server could not be reached. */
  status: number
  /** A message that can be shown to the user as-is. */
  message: string
  /** Messages per form field, e.g. { widthCm: "must be greater than 0" }. Empty if none. */
  fieldErrors: Record<string, string>
}

/** Every client call resolves to either data or an error; it never throws. */
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError }

// The API is served by the same Next.js app, so requests use relative paths ("/api/...").
const NETWORK_ERROR_MESSAGE =
  'Could not reach the server. Check that the app is running.'

const TIMEOUT_MESSAGE = 'The server took too long to answer. Please try again.'

/**
 * A request still unanswered after this long is given up and reported as an error, so a
 * screen waiting on it (a dialog that cannot close while saving, for example) never waits forever.
 */
export const REQUEST_TIMEOUT_MS = 15_000

/** Sends a JSON request and turns any outcome into an ApiResult. */
export async function request<T>(path: string, init: RequestInit): Promise<ApiResult<T>> {
  let response: Response
  let body: unknown
  const limit = withTimeout(init.signal ?? undefined)
  try {
    response = await fetch(path, {
      ...init,
      signal: limit.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    })
    body = await readJsonSafely(response)
  } catch (error) {
    // No complete HTTP response arrived: offline, DNS, the caller aborted, or the timeout above.
    const message = isTimeout(error) ? TIMEOUT_MESSAGE : NETWORK_ERROR_MESSAGE
    return { ok: false, error: { status: 0, message, fieldErrors: {} } }
  } finally {
    limit.done()
  }

  if (response.ok) {
    return { ok: true, data: body as T }
  }
  return { ok: false, error: toApiError(response.status, body) }
}

/**
 * The signal for one request: it aborts after REQUEST_TIMEOUT_MS, and also when the caller's
 * own signal aborts (a newer request replaced this one). Built from a plain AbortController
 * rather than AbortSignal.any(), which some browsers we support do not have (Safari before
 * 17.4, Firefox before 124, Chrome/Edge before 116). `done` stops the timer and the listener.
 */
function withTimeout(signal: AbortSignal | undefined): { signal: AbortSignal; done: () => void } {
  if (signal === undefined) {
    return { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), done: () => {} }
  }
  const controller = new AbortController()
  const followCaller = () => controller.abort(signal.reason)
  if (signal.aborted) followCaller()
  else signal.addEventListener('abort', followCaller, { once: true })
  const timer = setTimeout(
    () => controller.abort(new DOMException('The operation timed out.', 'TimeoutError')),
    REQUEST_TIMEOUT_MS,
  )
  return {
    signal: controller.signal,
    done: () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', followCaller)
    },
  }
}

/** AbortSignal.timeout() rejects fetch (or reading the body) with a "TimeoutError". */
function isTimeout(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === 'TimeoutError'
}

/** Reads the body as JSON; returns null for an empty or non-JSON body. */
async function readJsonSafely(response: Response): Promise<unknown> {
  const text = await response.text()
  if (text === '') {
    return null
  }
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Checks at runtime that a body has the { errors: { field: message } } shape. */
function isValidationErrorBody(body: unknown): body is ValidationErrorBody {
  if (typeof body !== 'object' || body === null || !('errors' in body)) {
    return false
  }
  const errors = (body as { errors: unknown }).errors
  return (
    typeof errors === 'object' &&
    errors !== null &&
    Object.values(errors).every((value) => typeof value === 'string')
  )
}

/** Maps a non-2xx response to the single ApiError shape the UI understands. */
function toApiError(status: number, body: unknown): ApiError {
  const fieldErrors = isValidationErrorBody(body) ? body.errors : {}

  let message: string
  if (status === 400) {
    message = 'Some fields are invalid. Please correct them and try again.'
  } else if (status === 404) {
    message = 'It was not found. It may have been deleted.'
  } else if (status === 409) {
    // US-13 AT-6: the field message (e.g. the duplicate layout name) is the one to show.
    message = Object.values(fieldErrors)[0] ?? 'This conflicts with existing data.'
  } else if (status >= 500) {
    message = 'The server is unavailable right now. Please try again later.'
  } else {
    message = `Unexpected response from the server (HTTP ${status}).`
  }

  return { status, message, fieldErrors }
}
