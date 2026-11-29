'use client'

import { Trash2 } from 'lucide-react'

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
 */
export function ClearPlacedItems({
  count,
  onConfirm,
}: {
  count: number
  onConfirm: () => void
}) {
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
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {items} from the plan?</AlertDialogTitle>
          <AlertDialogDescription>
            The plan will be empty. Your saved layouts are not changed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Remove all
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
