// CH-02: sample catalog and cities for development, staging and demos.
// Every row has a stable `slug`: the seed upserts by slug, so running it again
// updates rows in place and never duplicates them or breaks saved layouts.
// All retailers, items and stores are fictional SAMPLE DATA (the UI labels them as such).
// US-17a: physical stores are linked to items through `source`: a store stocks every
// item its retailer sells.

import type { ItemCategory } from '../../src/features/catalog/model/catalog'

/** Fictional retailers. A retailer can have many physical shops (SEED_STORES, US-17a). */
export const SAMPLE_SOURCES = ['sample-nordic-home', 'sample-casa-moderna', 'sample-atelier-classico'] as const
export type SampleSource = (typeof SAMPLE_SOURCES)[number]

const urlFor = (source: SampleSource, slug: string) => `https://example.com/${source}/${slug}`

export interface SeedCity {
  slug: string
  name: string
  /** ISO 3166-1 alpha-2 country code. */
  country: string
  latitude: number
  longitude: number
}

export interface SeedItem {
  slug: string
  name: string
  category: ItemCategory
  widthCm: number
  depthCm: number
  heightCm: number
  /** Integer cents: 34900 = 349,00 €. */
  priceCents: number
  styleTags: string[]
  roomTypeTags: string[]
  /** Key of the (fictional) retailer that sells the item. Store rows link to items by it (US-17a). */
  source: SampleSource
  /** Product page at that retailer. example.com is reserved, so no real shop is implied. */
  sourceUrl: string
}

/**
 * US-17a: a physical shop of a sample retailer. Only who, where and which retailer:
 * no stock, price or opening hours (US-17 AT-5: no live claims).
 */
export interface SeedStore {
  slug: string
  name: string
  source: SampleSource
  /** A made-up street address, so no real shop is implied. */
  address: string
  /** Slug of the SEED_CITIES entry the store is in. */
  citySlug: string
  latitude: number
  longitude: number
}

export const SEED_CITIES: SeedCity[] = [
  { slug: 'porto', name: 'Porto', country: 'PT', latitude: 41.1579, longitude: -8.6291 },
  { slug: 'lisboa', name: 'Lisboa', country: 'PT', latitude: 38.7223, longitude: -9.1393 },
  { slug: 'braga', name: 'Braga', country: 'PT', latitude: 41.5454, longitude: -8.4265 },
  { slug: 'coimbra', name: 'Coimbra', country: 'PT', latitude: 40.2033, longitude: -8.4103 },
  { slug: 'aveiro', name: 'Aveiro', country: 'PT', latitude: 40.6405, longitude: -8.6538 },
  { slug: 'faro', name: 'Faro', country: 'PT', latitude: 37.0194, longitude: -7.9322 },
]

export const SEED_ITEMS: SeedItem[] = [
  { slug: 'sofa-nordic-3-seat', name: 'Nordic 3-seat sofa', category: 'sofa', widthCm: 210, depthCm: 90, heightCm: 80, priceCents: 49900, styleTags: ['nordic'], roomTypeTags: ['living-room'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'sofa-nordic-3-seat') },
  { slug: 'sofa-compact-2-seat', name: 'Compact 2-seat sofa', category: 'sofa', widthCm: 150, depthCm: 82, heightCm: 78, priceCents: 32900, styleTags: ['modern'], roomTypeTags: ['living-room', 'office'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'sofa-compact-2-seat') },
  { slug: 'armchair-reading', name: 'Reading armchair', category: 'armchair', widthCm: 80, depthCm: 85, heightCm: 95, priceCents: 19900, styleTags: ['classic'], roomTypeTags: ['living-room', 'bedroom'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'armchair-reading') },
  { slug: 'armchair-rattan', name: 'Rattan armchair', category: 'armchair', widthCm: 75, depthCm: 72, heightCm: 82, priceCents: 14900, styleTags: ['boho'], roomTypeTags: ['living-room'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'armchair-rattan') },
  { slug: 'bed-double-oak', name: 'Double bed, oak', category: 'bed', widthCm: 160, depthCm: 205, heightCm: 95, priceCents: 44900, styleTags: ['nordic'], roomTypeTags: ['bedroom'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'bed-double-oak') },
  { slug: 'bed-single-white', name: 'Single bed, white', category: 'bed', widthCm: 90, depthCm: 200, heightCm: 85, priceCents: 21900, styleTags: ['modern'], roomTypeTags: ['bedroom'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'bed-single-white') },
  { slug: 'table-dining-6', name: 'Dining table for 6', category: 'table', widthCm: 180, depthCm: 90, heightCm: 75, priceCents: 39900, styleTags: ['industrial'], roomTypeTags: ['dining-room'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'table-dining-6') },
  { slug: 'table-coffee-round', name: 'Round coffee table', category: 'table', widthCm: 80, depthCm: 80, heightCm: 40, priceCents: 8900, styleTags: ['nordic'], roomTypeTags: ['living-room'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'table-coffee-round') },
  { slug: 'chair-dining-wood', name: 'Wooden dining chair', category: 'chair', widthCm: 45, depthCm: 52, heightCm: 82, priceCents: 5900, styleTags: ['nordic'], roomTypeTags: ['dining-room', 'kitchen'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'chair-dining-wood') },
  { slug: 'chair-office-ergonomic', name: 'Ergonomic office chair', category: 'chair', widthCm: 65, depthCm: 65, heightCm: 115, priceCents: 17900, styleTags: ['modern'], roomTypeTags: ['office'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'chair-office-ergonomic') },
  { slug: 'desk-standing', name: 'Standing desk', category: 'desk', widthCm: 140, depthCm: 70, heightCm: 120, priceCents: 29900, styleTags: ['modern'], roomTypeTags: ['office'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'desk-standing') },
  { slug: 'desk-compact-writing', name: 'Compact writing desk', category: 'desk', widthCm: 100, depthCm: 50, heightCm: 75, priceCents: 12900, styleTags: ['nordic'], roomTypeTags: ['bedroom', 'office'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'desk-compact-writing') },
  { slug: 'storage-wardrobe-2-door', name: '2-door wardrobe', category: 'storage', widthCm: 100, depthCm: 60, heightCm: 200, priceCents: 27900, styleTags: ['modern'], roomTypeTags: ['bedroom'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'storage-wardrobe-2-door') },
  { slug: 'storage-bookcase-5-shelf', name: '5-shelf bookcase', category: 'storage', widthCm: 80, depthCm: 30, heightCm: 180, priceCents: 9900, styleTags: ['industrial'], roomTypeTags: ['living-room', 'office'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'storage-bookcase-5-shelf') },
  { slug: 'lighting-floor-lamp', name: 'Arc floor lamp', category: 'lighting', widthCm: 40, depthCm: 40, heightCm: 180, priceCents: 7900, styleTags: ['modern'], roomTypeTags: ['living-room'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'lighting-floor-lamp') },
  { slug: 'lighting-bedside-lamp', name: 'Bedside table lamp', category: 'lighting', widthCm: 25, depthCm: 25, heightCm: 45, priceCents: 2900, styleTags: ['nordic'], roomTypeTags: ['bedroom'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'lighting-bedside-lamp') },
]

/**
 * US-17a: every sample retailer has shops in a few seeded cities, spread so that the nearest
 * store changes with the room's city. Coordinates are near the city centre, not real addresses.
 */
export const SEED_STORES: SeedStore[] = [
  { slug: 'nordic-home-porto', name: 'Nordic Home Porto', source: 'sample-nordic-home', address: 'Rua das Amostras 12', citySlug: 'porto', latitude: 41.1621, longitude: -8.6219 },
  { slug: 'nordic-home-lisboa', name: 'Nordic Home Lisboa', source: 'sample-nordic-home', address: 'Avenida Exemplo 140', citySlug: 'lisboa', latitude: 38.7369, longitude: -9.1427 },
  { slug: 'nordic-home-faro', name: 'Nordic Home Faro', source: 'sample-nordic-home', address: 'Rua do Teste 3', citySlug: 'faro', latitude: 37.0215, longitude: -7.9355 },
  { slug: 'casa-moderna-braga', name: 'Casa Moderna Braga', source: 'sample-casa-moderna', address: 'Rua Fictícia 45', citySlug: 'braga', latitude: 41.5502, longitude: -8.4201 },
  { slug: 'casa-moderna-coimbra', name: 'Casa Moderna Coimbra', source: 'sample-casa-moderna', address: 'Avenida da Demonstração 8', citySlug: 'coimbra', latitude: 40.2110, longitude: -8.4292 },
  { slug: 'casa-moderna-lisboa', name: 'Casa Moderna Lisboa', source: 'sample-casa-moderna', address: 'Rua Imaginária 220', citySlug: 'lisboa', latitude: 38.7480, longitude: -9.1550 },
  { slug: 'casa-moderna-aveiro', name: 'Casa Moderna Aveiro', source: 'sample-casa-moderna', address: 'Rua do Protótipo 17', citySlug: 'aveiro', latitude: 40.6380, longitude: -8.6450 },
  { slug: 'atelier-classico-porto', name: 'Atelier Clássico Porto', source: 'sample-atelier-classico', address: 'Rua de Exemplo 77', citySlug: 'porto', latitude: 41.1496, longitude: -8.6109 },
  { slug: 'atelier-classico-coimbra', name: 'Atelier Clássico Coimbra', source: 'sample-atelier-classico', address: 'Largo da Amostra 5', citySlug: 'coimbra', latitude: 40.2085, longitude: -8.4196 },
]
