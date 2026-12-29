// CH-02: sample catalog and cities for development, staging and demos.
// Every row has a stable `slug`: the seed upserts by slug, so running it again
// updates rows in place and never duplicates them or breaks saved layouts.
// All retailers, items and stores are fictional SAMPLE DATA (the UI labels them as such).
// US-17a: physical stores are linked to items through `source`: a store stocks every
// item its retailer sells.
// CH-12: about 45 items from 4 retailers with shops in 12 cities, so the catalog and the
// "Where to buy" panel look like a real catalogue in demos. The original 16 items and 9 stores
// keep their slugs, names and prices (saved layouts, E2E selectors and US-16 depend on them).

import type { ItemCategory } from '../../src/features/catalog/model/catalog'

/** Fictional retailers. A retailer can have many physical shops (SEED_STORES, US-17a). */
export const SAMPLE_SOURCES = [
  'sample-nordic-home',
  'sample-casa-moderna',
  'sample-atelier-classico',
  'sample-loft-loom',
] as const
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
  /** A plausible but made-up street address (the UI labels stores as sample data). */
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
  // CH-12: more cities, appended so the ids of the first six stay the same.
  { slug: 'guimaraes', name: 'Guimarães', country: 'PT', latitude: 41.4425, longitude: -8.2918 },
  { slug: 'viseu', name: 'Viseu', country: 'PT', latitude: 40.6566, longitude: -7.9125 },
  { slug: 'leiria', name: 'Leiria', country: 'PT', latitude: 39.7436, longitude: -8.8071 },
  { slug: 'evora', name: 'Évora', country: 'PT', latitude: 38.5714, longitude: -7.9135 },
  { slug: 'setubal', name: 'Setúbal', country: 'PT', latitude: 38.5244, longitude: -8.8882 },
  { slug: 'viana-do-castelo', name: 'Viana do Castelo', country: 'PT', latitude: 41.6932, longitude: -8.8329 },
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
  // CH-12: the expanded catalogue. US-16: no new item is nordic, for the bedroom and at most 200 €,
  // so "Nordic bedroom under €200" still finds only the desk and the lamp above.
  { slug: 'sofa-linen-2-seat', name: 'Linen 2-seat sofa', category: 'sofa', widthCm: 170, depthCm: 88, heightCm: 80, priceCents: 54900, styleTags: ['nordic'], roomTypeTags: ['living-room'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'sofa-linen-2-seat') },
  { slug: 'sofa-corner-l-shape', name: 'L-shaped corner sofa', category: 'sofa', widthCm: 260, depthCm: 160, heightCm: 85, priceCents: 89900, styleTags: ['modern'], roomTypeTags: ['living-room'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'sofa-corner-l-shape') },
  { slug: 'sofa-chesterfield-3-seat', name: 'Chesterfield 3-seat sofa', category: 'sofa', widthCm: 215, depthCm: 95, heightCm: 78, priceCents: 119900, styleTags: ['classic'], roomTypeTags: ['living-room'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'sofa-chesterfield-3-seat') },
  { slug: 'sofa-bed-click-clack', name: 'Click-clack sofa bed', category: 'sofa', widthCm: 190, depthCm: 95, heightCm: 85, priceCents: 34900, styleTags: ['industrial'], roomTypeTags: ['living-room', 'office'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'sofa-bed-click-clack') },
  { slug: 'armchair-oak-lounge', name: 'Oak lounge armchair', category: 'armchair', widthCm: 70, depthCm: 80, heightCm: 78, priceCents: 24900, styleTags: ['nordic'], roomTypeTags: ['living-room'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'armchair-oak-lounge') },
  { slug: 'armchair-velvet-wingback', name: 'Velvet wingback armchair', category: 'armchair', widthCm: 78, depthCm: 85, heightCm: 105, priceCents: 32900, styleTags: ['classic'], roomTypeTags: ['living-room', 'bedroom'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'armchair-velvet-wingback') },
  { slug: 'armchair-leather-club', name: 'Leather club armchair', category: 'armchair', widthCm: 85, depthCm: 88, heightCm: 80, priceCents: 44900, styleTags: ['industrial'], roomTypeTags: ['living-room', 'office'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'armchair-leather-club') },
  { slug: 'bed-bunk-pine', name: 'Pine bunk bed', category: 'bed', widthCm: 97, depthCm: 205, heightCm: 160, priceCents: 29900, styleTags: ['nordic'], roomTypeTags: ['bedroom'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'bed-bunk-pine') },
  { slug: 'bed-double-platform', name: 'Low platform double bed', category: 'bed', widthCm: 160, depthCm: 200, heightCm: 30, priceCents: 37900, styleTags: ['modern'], roomTypeTags: ['bedroom'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'bed-double-platform') },
  { slug: 'bed-king-upholstered', name: 'Upholstered king bed', category: 'bed', widthCm: 180, depthCm: 210, heightCm: 110, priceCents: 69900, styleTags: ['classic'], roomTypeTags: ['bedroom'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'bed-king-upholstered') },
  { slug: 'bed-double-metal', name: 'Metal frame double bed', category: 'bed', widthCm: 145, depthCm: 200, heightCm: 100, priceCents: 25900, styleTags: ['industrial'], roomTypeTags: ['bedroom'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'bed-double-metal') },
  { slug: 'table-dining-extendable-oak', name: 'Extendable oak dining table', category: 'table', widthCm: 160, depthCm: 90, heightCm: 75, priceCents: 54900, styleTags: ['nordic'], roomTypeTags: ['dining-room', 'kitchen'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'table-dining-extendable-oak') },
  { slug: 'table-coffee-glass', name: 'Glass coffee table', category: 'table', widthCm: 110, depthCm: 60, heightCm: 40, priceCents: 15900, styleTags: ['modern'], roomTypeTags: ['living-room'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'table-coffee-glass') },
  { slug: 'table-side-marble', name: 'Marble side table', category: 'table', widthCm: 45, depthCm: 45, heightCm: 55, priceCents: 12900, styleTags: ['classic'], roomTypeTags: ['living-room', 'bedroom'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'table-side-marble') },
  { slug: 'table-bistro-round', name: 'Round bistro table', category: 'table', widthCm: 70, depthCm: 70, heightCm: 75, priceCents: 9900, styleTags: ['industrial'], roomTypeTags: ['kitchen'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'table-bistro-round') },
  { slug: 'chair-dining-paper-cord', name: 'Paper cord dining chair', category: 'chair', widthCm: 55, depthCm: 51, heightCm: 76, priceCents: 14900, styleTags: ['nordic'], roomTypeTags: ['dining-room'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'chair-dining-paper-cord') },
  { slug: 'chair-dining-upholstered', name: 'Upholstered dining chair', category: 'chair', widthCm: 48, depthCm: 55, heightCm: 92, priceCents: 8900, styleTags: ['classic'], roomTypeTags: ['dining-room'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'chair-dining-upholstered') },
  { slug: 'chair-bar-stool-metal', name: 'Metal bar stool', category: 'chair', widthCm: 40, depthCm: 40, heightCm: 75, priceCents: 4900, styleTags: ['industrial'], roomTypeTags: ['kitchen'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'chair-bar-stool-metal') },
  { slug: 'chair-cane-accent', name: 'Cane accent chair', category: 'chair', widthCm: 55, depthCm: 60, heightCm: 80, priceCents: 11900, styleTags: ['boho'], roomTypeTags: ['living-room', 'bedroom'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'chair-cane-accent') },
  { slug: 'desk-corner', name: 'Corner desk', category: 'desk', widthCm: 140, depthCm: 120, heightCm: 75, priceCents: 22900, styleTags: ['modern'], roomTypeTags: ['office'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'desk-corner') },
  { slug: 'desk-walnut-secretary', name: 'Walnut secretary desk', category: 'desk', widthCm: 90, depthCm: 45, heightCm: 110, priceCents: 39900, styleTags: ['classic'], roomTypeTags: ['office', 'living-room'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'desk-walnut-secretary') },
  { slug: 'desk-steel-wood', name: 'Steel and wood desk', category: 'desk', widthCm: 120, depthCm: 60, heightCm: 76, priceCents: 17900, styleTags: ['industrial'], roomTypeTags: ['office'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'desk-steel-wood') },
  { slug: 'storage-wardrobe-3-door', name: '3-door wardrobe', category: 'storage', widthCm: 150, depthCm: 58, heightCm: 201, priceCents: 42900, styleTags: ['nordic'], roomTypeTags: ['bedroom'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'storage-wardrobe-3-door') },
  { slug: 'storage-sideboard-oak', name: 'Oak sideboard', category: 'storage', widthCm: 160, depthCm: 45, heightCm: 80, priceCents: 49900, styleTags: ['nordic'], roomTypeTags: ['dining-room', 'living-room'], source: 'sample-nordic-home', sourceUrl: urlFor('sample-nordic-home', 'storage-sideboard-oak') },
  { slug: 'storage-chest-6-drawer', name: '6-drawer chest', category: 'storage', widthCm: 80, depthCm: 48, heightCm: 95, priceCents: 18900, styleTags: ['modern'], roomTypeTags: ['bedroom'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'storage-chest-6-drawer') },
  { slug: 'storage-tv-unit-low', name: 'Low TV unit', category: 'storage', widthCm: 180, depthCm: 40, heightCm: 50, priceCents: 19900, styleTags: ['modern'], roomTypeTags: ['living-room'], source: 'sample-casa-moderna', sourceUrl: urlFor('sample-casa-moderna', 'storage-tv-unit-low') },
  { slug: 'lighting-floor-rattan', name: 'Rattan floor lamp', category: 'lighting', widthCm: 40, depthCm: 40, heightCm: 150, priceCents: 6900, styleTags: ['boho'], roomTypeTags: ['living-room', 'bedroom'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'lighting-floor-rattan') },
  { slug: 'lighting-floor-brass-reading', name: 'Brass reading floor lamp', category: 'lighting', widthCm: 30, depthCm: 30, heightCm: 160, priceCents: 18900, styleTags: ['classic'], roomTypeTags: ['living-room', 'office'], source: 'sample-atelier-classico', sourceUrl: urlFor('sample-atelier-classico', 'lighting-floor-brass-reading') },
  { slug: 'lighting-floor-tripod', name: 'Steel tripod floor lamp', category: 'lighting', widthCm: 55, depthCm: 55, heightCm: 160, priceCents: 8900, styleTags: ['industrial'], roomTypeTags: ['living-room', 'office'], source: 'sample-loft-loom', sourceUrl: urlFor('sample-loft-loom', 'lighting-floor-tripod') },
]

/**
 * US-17a: every sample retailer has shops in a few seeded cities, spread so that the nearest
 * store changes with the room's city. Coordinates are near the city centre, not real addresses.
 */
export const SEED_STORES: SeedStore[] = [
  { slug: 'nordic-home-porto', name: 'Nordic Home Porto', source: 'sample-nordic-home', address: 'Rua do Bonjardim 418', citySlug: 'porto', latitude: 41.1621, longitude: -8.6219 },
  { slug: 'nordic-home-lisboa', name: 'Nordic Home Lisboa', source: 'sample-nordic-home', address: 'Avenida da República 140', citySlug: 'lisboa', latitude: 38.7369, longitude: -9.1427 },
  { slug: 'nordic-home-faro', name: 'Nordic Home Faro', source: 'sample-nordic-home', address: 'Rua de Santo António 33', citySlug: 'faro', latitude: 37.0215, longitude: -7.9355 },
  { slug: 'casa-moderna-braga', name: 'Casa Moderna Braga', source: 'sample-casa-moderna', address: 'Avenida da Liberdade 545', citySlug: 'braga', latitude: 41.5502, longitude: -8.4201 },
  { slug: 'casa-moderna-coimbra', name: 'Casa Moderna Coimbra', source: 'sample-casa-moderna', address: 'Avenida Fernão de Magalhães 208', citySlug: 'coimbra', latitude: 40.2110, longitude: -8.4292 },
  { slug: 'casa-moderna-lisboa', name: 'Casa Moderna Lisboa', source: 'sample-casa-moderna', address: 'Avenida de Roma 220', citySlug: 'lisboa', latitude: 38.7480, longitude: -9.1550 },
  { slug: 'casa-moderna-aveiro', name: 'Casa Moderna Aveiro', source: 'sample-casa-moderna', address: 'Avenida Doutor Lourenço Peixinho 117', citySlug: 'aveiro', latitude: 40.6380, longitude: -8.6450 },
  { slug: 'atelier-classico-porto', name: 'Atelier Clássico Porto', source: 'sample-atelier-classico', address: 'Rua de Miguel Bombarda 77', citySlug: 'porto', latitude: 41.1496, longitude: -8.6109 },
  { slug: 'atelier-classico-coimbra', name: 'Atelier Clássico Coimbra', source: 'sample-atelier-classico', address: 'Rua Ferreira Borges 51', citySlug: 'coimbra', latitude: 40.2085, longitude: -8.4196 },
  // CH-12: every retailer has shops in several cities, and every seeded city has at least one.
  { slug: 'nordic-home-braga', name: 'Nordic Home Braga', source: 'sample-nordic-home', address: 'Rua Nova de Santa Cruz 96', citySlug: 'braga', latitude: 41.5568, longitude: -8.4054 },
  { slug: 'nordic-home-leiria', name: 'Nordic Home Leiria', source: 'sample-nordic-home', address: 'Avenida Heróis de Angola 61', citySlug: 'leiria', latitude: 39.7471, longitude: -8.8019 },
  { slug: 'nordic-home-viseu', name: 'Nordic Home Viseu', source: 'sample-nordic-home', address: 'Rua Formosa 24', citySlug: 'viseu', latitude: 40.6589, longitude: -7.9147 },
  { slug: 'casa-moderna-porto', name: 'Casa Moderna Porto', source: 'sample-casa-moderna', address: 'Avenida da Boavista 1540', citySlug: 'porto', latitude: 41.1597, longitude: -8.6440 },
  { slug: 'casa-moderna-evora', name: 'Casa Moderna Évora', source: 'sample-casa-moderna', address: 'Avenida Túlio Espanca 12', citySlug: 'evora', latitude: 38.5652, longitude: -7.9040 },
  { slug: 'casa-moderna-setubal', name: 'Casa Moderna Setúbal', source: 'sample-casa-moderna', address: 'Avenida Luísa Todi 302', citySlug: 'setubal', latitude: 38.5226, longitude: -8.8925 },
  { slug: 'atelier-classico-lisboa', name: 'Atelier Clássico Lisboa', source: 'sample-atelier-classico', address: 'Rua de São Bento 186', citySlug: 'lisboa', latitude: 38.7142, longitude: -9.1540 },
  { slug: 'atelier-classico-guimaraes', name: 'Atelier Clássico Guimarães', source: 'sample-atelier-classico', address: 'Rua de Santa Maria 38', citySlug: 'guimaraes', latitude: 41.4448, longitude: -8.2937 },
  { slug: 'atelier-classico-evora', name: 'Atelier Clássico Évora', source: 'sample-atelier-classico', address: 'Rua 5 de Outubro 19', citySlug: 'evora', latitude: 38.5707, longitude: -7.9097 },
  { slug: 'atelier-classico-viana-do-castelo', name: 'Atelier Clássico Viana do Castelo', source: 'sample-atelier-classico', address: 'Rua Manuel Espregueira 55', citySlug: 'viana-do-castelo', latitude: 41.6946, longitude: -8.8301 },
  { slug: 'loft-loom-porto', name: 'Loft & Loom Porto', source: 'sample-loft-loom', address: 'Rua do Almada 233', citySlug: 'porto', latitude: 41.1512, longitude: -8.6136 },
  { slug: 'loft-loom-lisboa', name: 'Loft & Loom Lisboa', source: 'sample-loft-loom', address: 'Rua da Prata 145', citySlug: 'lisboa', latitude: 38.7104, longitude: -9.1366 },
  { slug: 'loft-loom-guimaraes', name: 'Loft & Loom Guimarães', source: 'sample-loft-loom', address: 'Avenida Conde de Margaride 410', citySlug: 'guimaraes', latitude: 41.4471, longitude: -8.2985 },
  { slug: 'loft-loom-leiria', name: 'Loft & Loom Leiria', source: 'sample-loft-loom', address: 'Rua Barão de Viamonte 72', citySlug: 'leiria', latitude: 39.7448, longitude: -8.8092 },
  { slug: 'loft-loom-setubal', name: 'Loft & Loom Setúbal', source: 'sample-loft-loom', address: 'Avenida 5 de Outubro 88', citySlug: 'setubal', latitude: 38.5275, longitude: -8.8860 },
  { slug: 'loft-loom-viseu', name: 'Loft & Loom Viseu', source: 'sample-loft-loom', address: 'Avenida Alberto Sampaio 130', citySlug: 'viseu', latitude: 40.6528, longitude: -7.9172 },
]
