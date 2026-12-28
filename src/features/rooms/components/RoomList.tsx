import Link from 'next/link'
import { ChevronRight, DoorOpen, MapPin, Plus, Ruler, SquareDashed } from 'lucide-react'

import type { Room } from '@/features/rooms/types'
import { Button } from '@/components/ui/button'
import { RoomThumbnail } from '@/features/rooms/components/RoomThumbnail'
import { formatRoomLocation } from '@/features/locations/model/location'
import { formatArea } from '@/features/rooms/model/roomFormat'

const STEPS = [
  { title: 'Create a room', description: 'Add its name and real dimensions.' },
  { title: 'Add furniture', description: 'Place items from the catalog on the plan.' },
  {
    title: 'Save layouts & find stores',
    description: 'Keep arrangements to compare and check nearby stores.',
  },
] as const

// A faint floor-plan grid fades into the empty state, echoing the room thumbnails.
const EMPTY_GRID_STYLE = {
  backgroundImage: [
    'linear-gradient(to right, color-mix(in oklch, var(--border), transparent 45%) 1px, transparent 1px)',
    'linear-gradient(to bottom, color-mix(in oklch, var(--border), transparent 45%) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '20px 20px, 20px 20px',
  maskImage: 'linear-gradient(to bottom right, black, transparent 75%)',
  WebkitMaskImage: 'linear-gradient(to bottom right, black, transparent 75%)',
}

/** US-02: the saved rooms, newest first, or an empty state when there are none. */
export function RoomList({ rooms }: { rooms: Room[] }) {
  if (rooms.length === 0) {
    return (
      <div className="relative mt-6 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={EMPTY_GRID_STYLE}
        />
        <div className="relative grid gap-8 px-6 py-8 sm:px-10 sm:py-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-center md:gap-12">
          <div className="grid justify-items-start gap-4">
            <span className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand">
              <DoorOpen className="size-5" aria-hidden="true" />
            </span>
            <div className="grid gap-1.5">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                No rooms yet
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Create your first room and FurniMi will help you plan what fits.
              </p>
            </div>
            <Button asChild size="lg" className="h-10 px-4">
              <Link href="/rooms/new">
                <Plus aria-hidden="true" />
                Create your first room
              </Link>
            </Button>
          </div>
          <ol
            aria-label="How FurniMi works"
            className="grid gap-4 rounded-xl border border-border bg-background/80 p-4 sm:p-5"
          >
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3"
              >
                <span
                  className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="grid gap-0.5 pt-0.5">
                  <span className="text-sm font-medium text-foreground">{step.title}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {step.description}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    )
  }

  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
      {rooms.map((room) => (
        <li key={room.id}>
          <Link
            href={`/rooms/${room.id}`}
            className="group flex h-full flex-col overflow-hidden rounded-lg bg-card ring-1 ring-foreground/10 transition duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-brand/40 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <RoomThumbnail room={room} />
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-medium break-words text-foreground">{room.name}</h2>
                <ChevronRight
                  className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </div>
              <dl className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Ruler className="size-3 shrink-0" aria-hidden="true" />
                  <dt className="sr-only">Dimensions</dt>
                  <dd>
                    {room.widthCm} × {room.lengthCm} cm
                  </dd>
                </div>
                <div className="flex items-center gap-1">
                  <SquareDashed className="size-3 shrink-0" aria-hidden="true" />
                  <dt className="sr-only">Area</dt>
                  <dd>{formatArea(room)}</dd>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="size-3 shrink-0" aria-hidden="true" />
                  <dt className="sr-only">Location</dt>
                  <dd>{formatRoomLocation(room) ?? 'No location'}</dd>
                </div>
              </dl>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
