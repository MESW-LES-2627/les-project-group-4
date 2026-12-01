'use client'

import { Trash2 } from 'lucide-react'
import { useRef, type RefObject } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

/**
 * Removes every placed item from the room's unsaved plan, after a confirmation, so a stray
 * click does not wipe the plan. Saved layouts are not touched. Hidden when the plan is empty.
 * The button is gone after a confirm, so focus moves to `focusAfterConfirm` instead of the
 * page start. Cancel and Escape give it back to the button, as usual.
 */
export function ClearPlacedItems({
  count,
  onConfirm,
  focusAfterConfirm,
}: {
  count: number
  onConfirm: () => void
  focusAfterConfirm: RefObject<HTMLElement | null>
}) {
  const confirmed = useRef(false)

  if (count === 0) return null

  const items = count === 1 ? 'the item' : `all ${count} items`

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size="xs" className="text-muted-foreground">
          <Trash2 aria-hidden="true" />
          Remove all
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          if (!confirmed.current) return
          confirmed.current = false
          event.preventDefault()
          focusAfterConfirm.current?.focus()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {items} from the plan?</AlertDialogTitle>
          <AlertDialogDescription>
            The plan will be empty. Your saved layouts are not changed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              confirmed.current = true
              onConfirm()
            }}
          >
            Remove all
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
