import { GET } from '@/app/api/rooms/[id]/stores/route'

// Seeded city coordinates (prisma/seed-data).
export const porto = { id: 1, name: 'Porto', latitude: 41.1579, longitude: -8.6291 }
export const lisboa = { id: 2, name: 'Lisboa', latitude: 38.7223, longitude: -9.1393 }

/** What findRoomById returns (ROOM_SELECT), with the location under test. */
export function room(location: {
  city?: typeof porto | null
  latitude?: number | null
  longitude?: number | null
}) {
  return {
    id: 3,
    name: 'Living room',
    widthCm: 400,
    lengthCm: 300,
    city: null,
    latitude: null,
    longitude: null,
    budgetCents: null,
    ...location,
  }
}

// Catalog items and their retailers (Item.source).
export const sofa = { id: 4, source: 'sample-nordic-home' }
export const desk = { id: 7, source: 'sample-casa-moderna' }
export const lamp = { id: 9, source: 'sample-nordic-home' }

const store = (id: number, name: string, source: string, city: string, latitude: number, longitude: number) => ({
  id,
  name,
  source,
  address: `Rua ${id}`,
  city: { name: city },
  latitude,
  longitude,
})

// Store rows as findStoresBySource returns them (a subset of SEED_STORES).
export const nordicPorto = store(1, 'Nordic Home Porto', 'sample-nordic-home', 'Porto', 41.1621, -8.6219)
export const nordicLisboa = store(2, 'Nordic Home Lisboa', 'sample-nordic-home', 'Lisboa', 38.7369, -9.1427)
export const nordicFaro = store(3, 'Nordic Home Faro', 'sample-nordic-home', 'Faro', 37.0215, -7.9355)
export const modernaBraga = store(4, 'Casa Moderna Braga', 'sample-casa-moderna', 'Braga', 41.5502, -8.4201)
export const modernaLisboa = store(6, 'Casa Moderna Lisboa', 'sample-casa-moderna', 'Lisboa', 38.748, -9.155)

/** Mocks the database read by the route: the room, the items' retailers and the stores. */
export function storesWhere(stores: ReturnType<typeof store>[]) {
  return ({ where }: { where: { source: { in: string[] } } }) =>
    Promise.resolve(stores.filter((s) => where.source.in.includes(s.source)))
}

export function itemsWhere(items: { id: number; source: string }[]) {
  return ({ where }: { where: { id: { in: number[] } } }) =>
    Promise.resolve(items.filter((item) => where.id.in.includes(item.id)))
}

/** Calls GET the way Next.js does: `params` is a Promise. */
export function getStores(query: string, id = '3') {
  return GET(new Request(`http://localhost/api/rooms/${id}/stores${query}`), {
    params: Promise.resolve({ id }),
  })
}
