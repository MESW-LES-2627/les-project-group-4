import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

import { RoomDetails } from '@/features/rooms/components/RoomDetails'
import { findItems } from '@/features/catalog/server/items'
import { listItemsQuerySchema } from '@/features/catalog/schema'
import { findCities } from '@/features/locations/server/cities'
import type { City } from '@/features/locations/types'
import { roomIdSchema } from '@/features/rooms/schema'
import { findLayoutsWithItems } from '@/features/rooms/server/layouts'
import { findRoomById } from '@/features/rooms/server/rooms'

export const metadata: Metadata = {
  title: 'FurniMi - Room',
}

/**
 * US-04b: the city list for the edit dialog, or null if it cannot be loaded. The room page
 * still works; the location field then says so (same as the create-room page).
 */
async function loadCities(): Promise<City[] | null> {
  try {
    return await findCities()
  } catch (error) {
    console.error('Failed to load cities', error)
    return null
  }
}

/**
 * US-03: loads one room on the server. A malformed id and a missing room both show not-found.tsx;
 * loading.tsx and error.tsx cover the other states.
 * US-09: also loads the catalog, filtered by ?category=, for the room's add panel.
 * US-14b: also loads the room's saved layouts.
 * US-04b: also loads the cities, for the location in the edit dialog.
 */
export default async function RoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { id } = await params
  const parsed = roomIdSchema.safeParse(id)
  if (!parsed.success) {
    notFound()
  }

  const { category } = await searchParams
  const catalogQuery = listItemsQuerySchema.safeParse({ category })
  if (!catalogQuery.success) {
    notFound()
  }

  const [room, catalogItems, cities] = await Promise.all([
    findRoomById(parsed.data),
    findItems(catalogQuery.data),
    loadCities(),
  ])
  if (room === null) {
    notFound()
  }
  const layouts = await findLayoutsWithItems(room.id)

  return (
    <main className="flex flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <section className="mx-auto grid w-full max-w-7xl content-start gap-6">
        <Link
          href="/rooms"
          className="group inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft
            className="size-4 transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          My rooms
        </Link>
        <RoomDetails
          room={room}
          catalogItems={catalogItems}
          category={catalogQuery.data.category}
          layouts={layouts}
          cities={cities}
        />
      </section>
    </main>
  )
}
