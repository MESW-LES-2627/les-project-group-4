'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { LoaderCircle, TriangleAlert } from 'lucide-react'

import { TextField } from '@/components/form/TextField'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { LocationField } from '@/features/locations/components/LocationField'
import {
  isSameLocation,
  toLocationInput,
  toLocationUpdateRequest,
} from '@/features/locations/model/location'
import type { RoomLocationInput } from '@/features/locations/schema'
import type { City } from '@/features/locations/types'
import type { PlacedItem } from '@/features/plan/model/layout'
import { useRoomForm } from '@/features/rooms/hooks/useRoomForm'
import { useUpdateRoom } from '@/features/rooms/hooks/useUpdateRoom'
import { budgetFieldText, parseBudgetInput } from '@/features/rooms/model/roomBudget'
import {
  describeItemsOutside,
  findItemsOutside,
  hasItemsOutside,
} from '@/features/rooms/model/roomEdit'
import {
  toRoomFormValues,
  toUpdateRoomRequest,
  type RoomFormField,
} from '@/features/rooms/model/roomValidation'
import { ROOM_NAME_MAX } from '@/features/rooms/schema'
import type { LayoutWithItems, Room, UpdateRoomRequest } from '@/features/rooms/types'

interface EditRoomFormProps {
  room: Room
  /** US-04b: the seeded cities for the location field, or null when they could not be loaded. */
  cities: City[] | null
  placedItems: readonly PlacedItem[]
  savedLayouts: readonly LayoutWithItems[]
  onSavingChange: (saving: boolean) => void
  onSaved: () => void
  onCancel: () => void
}

/**
 * US-04: the edit form inside the EditRoom dialog. Starts with the current values (AT-1) and
 * uses the create-room validation, so nothing is sent while a field is invalid (AT-2). Saving
 * is useUpdateRoom (AT-3). Dimensions that would leave placed items outside the room, in the
 * current plan or in a saved layout, ask for confirmation first (AT-4).
 * US-12b AT-1: also the room's budget, in euros. It is not a create-room field, so it is kept
 * here rather than in useRoomForm (shared with CreateRoomForm). Empty means no budget, and
 * clearing a stored budget sends null, which removes it.
 * US-04b: also the room's location, with the create-room location field (US-15). It is sent
 * only when it changed, so an edit that leaves it alone keeps the stored one (AT-5); "No
 * location" sends nulls, which remove it (AT-4).
 */
export function EditRoomForm({
  room,
  cities,
  placedItems,
  savedLayouts,
  onSavingChange,
  onSaved,
  onCancel,
}: EditRoomFormProps) {
  const form = useRoomForm(toRoomFormValues(room))
  // US-12b: the budget field, pre-filled from the room ("600", "1250,50" or empty).
  const [budgetText, setBudgetText] = useState(() => budgetFieldText(room.budgetCents))
  const [budgetTouched, setBudgetTouched] = useState(false)
  const [budgetSubmitted, setBudgetSubmitted] = useState(false)
  const [budgetServerError, setBudgetServerError] = useState<string | null>(null)
  const budgetRef = useRef<HTMLInputElement>(null)
  const budget = parseBudgetInput(budgetText)
  // US-04b: the location field, pre-filled from the room (a city, coordinates or nothing).
  const savedLocation = useMemo(() => toLocationInput(room), [room])
  const [location, setLocation] = useState<RoomLocationInput>(savedLocation)
  const [isLocating, setIsLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  // The room's own city is always an option, even when the city list could not be loaded.
  const cityOptions = useMemo(() => {
    const list = cities ?? []
    const city = room.city
    if (city === null || list.some((option) => option.id === city.id)) return list
    return [city, ...list]
  }, [cities, room.city])
  // Like the other fields: shown once the field was left or the form was submitted.
  const budgetError =
    budgetServerError ??
    (!budget.ok && (budgetTouched || budgetSubmitted) ? budget.message : undefined)
  // AT-4: the request waiting for "Save anyway", with the warning to show.
  const [pending, setPending] = useState<{ request: UpdateRoomRequest; lines: string[] } | null>(
    null,
  )
  const { isSaving, submitError, save, clearError } = useUpdateRoom(room.id, {
    onFieldErrors: (errors) => {
      setPending(null)
      form.applyServerErrors(errors)
    },
    onBudgetError: (message) => {
      setPending(null)
      setBudgetServerError(message)
      budgetRef.current?.focus()
    },
    onLocationError: (message) => {
      setPending(null)
      setLocationError(message)
    },
    onSaved,
  })

  useEffect(() => {
    onSavingChange(isSaving)
  }, [isSaving, onSavingChange])

  /** The form's field props; any change drops a pending warning, which was for the old values. */
  function fieldProps(field: RoomFormField) {
    const props = form.getFieldProps(field)
    return {
      ...props,
      onValueChange: (value: string) => {
        setPending(null)
        props.onValueChange(value)
      },
    }
  }

  return (
    <form
      aria-label="Edit room"
      className="grid gap-3"
      noValidate
      onSubmit={(event) => {
        setBudgetSubmitted(true)
        form.handleSubmit((values) => {
          // US-04b: no saving while "Use my location" is still waiting for the browser.
          if (isLocating) return
          // The room fields are valid here (useRoomForm focuses the first invalid one
          // otherwise); the budget field comes after them, so it is checked last.
          if (!budget.ok) {
            budgetRef.current?.focus()
            return
          }
          const fields = toUpdateRoomRequest(values)
          if (fields === null) return
          // Always sent: null removes a stored budget.
          const request: UpdateRoomRequest = {
            ...fields,
            budgetCents: budget.budgetCents,
            // US-04b: only a changed location is sent; left out, the stored one is kept.
            ...(isSameLocation(location, savedLocation) ? {} : toLocationUpdateRequest(location)),
          }
          const report = findItemsOutside(placedItems, savedLayouts, room, request)
          if (hasItemsOutside(report)) {
            clearError()
            setPending({ request, lines: describeItemsOutside(report) })
            return
          }
          return save(request)
        })(event)
      }}
    >
      <TextField
        {...fieldProps('name')}
        name="name"
        label="Room name"
        maxLength={ROOM_NAME_MAX}
        autoComplete="off"
        spellCheck={false}
        required
      />

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField
          {...fieldProps('width')}
          name="width"
          label="Width (cm)"
          inputMode="numeric"
          autoComplete="off"
          required
        />
        <TextField
          {...fieldProps('length')}
          name="length"
          label="Length (cm)"
          inputMode="numeric"
          autoComplete="off"
          required
        />
      </div>

      <TextField
        id="room-budget"
        name="budget"
        label="Budget in euros (optional)"
        inputMode="decimal"
        autoComplete="off"
        value={budgetText}
        error={budgetError}
        inputRef={budgetRef}
        onValueChange={(value) => {
          setPending(null)
          setBudgetServerError(null)
          setBudgetText(value)
        }}
        onBlur={() => setBudgetTouched(true)}
      />

      <LocationField
        id="edit-room-location"
        cities={cityOptions}
        value={location}
        onChange={(next) => {
          setPending(null)
          setLocationError(null)
          setLocation(next)
        }}
        onLocatingChange={setIsLocating}
        serverError={locationError}
        citiesFailed={cities === null}
      />

      {pending !== null ? (
        <Alert>
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>Some items will not fit</AlertTitle>
          <AlertDescription>
            {pending.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>They stay where they are and are shown outside the room.</p>
          </AlertDescription>
        </Alert>
      ) : null}

      {submitError !== null ? (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>Could not save the room</AlertTitle>
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {pending !== null ? (
          <>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => setPending(null)}
            >
              Change dimensions
            </Button>
            <Button type="button" disabled={isSaving} onClick={() => save(pending.request)}>
              {isSaving ? 'Saving…' : 'Save anyway'}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" aria-busy={isSaving} disabled={isSaving || isLocating}>
              {isSaving ? (
                <>
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                'Save changes'
              )}
            </Button>
          </>
        )}
      </div>
    </form>
  )
}
