// US-16: turns a typed sentence ("Nordic bedroom under €500") into catalog filters.
// Deterministic and pure (no React, no fetch, no LLM), so the acceptance tests can call it
// directly. Every filter comes from words the sentence contains, so nothing is invented
// (AT-4), and the result is a ListItemsQuery, the type the filter panel and GET /api/items
// already use, so a sentence can only change the catalog filters (AT-5).

import { ITEM_CATEGORIES, type ItemCategory } from '@/features/catalog/model/catalog'
import { parsePriceInput } from '@/features/catalog/model/catalogFilters'
import type { ListItemsQuery } from '@/features/catalog/schema'

/** The tags the catalog knows (findTagOptions), so a newly seeded tag is understood too. */
export interface FilterVocabulary {
  style: string[]
  room: string[]
}

/**
 * What a sentence gives: filters, plus the words that were not used (so the UI can say so), or
 * the reason there are none. US-18 shows its fallback for `not-understood`.
 */
export type SentenceResult =
  | { ok: true; query: ListItemsQuery; ignored: string[] }
  | { ok: false; reason: 'empty' | 'not-understood' }

/**
 * US-16 AT-4: the message for a sentence that gives no filter. It stays true while the person
 * goes on with the manual filters (US-18 AT-2), and claims no understanding (US-18 AT-3).
 * US-18 (#45) owns the full fallback and may replace this text.
 */
export const SENTENCE_NOT_UNDERSTOOD =
  "Couldn't turn that into filters. Rephrase or use the filters below."

/** Words for each category; a Record, so a new category does not compile until it has words. */
const CATEGORY_WORDS: Record<ItemCategory, string[]> = {
  sofa: ['sofa', 'sofas', 'couch', 'couches'],
  armchair: ['armchair', 'armchairs'],
  bed: ['bed', 'beds'],
  table: ['table', 'tables'],
  chair: ['chair', 'chairs'],
  desk: ['desk', 'desks'],
  storage: ['storage', 'wardrobe', 'wardrobes'],
  lighting: ['lighting', 'lamp', 'lamps'],
}

/** Other words for a tag. Used only when the catalog has the tag. */
const TAG_SYNONYMS: Record<string, string> = {
  scandinavian: 'nordic',
  lounge: 'living-room',
}

/** "under €500" and the like: the price is at most N (inclusive, as the price filter is). */
const MAX_PHRASES = [
  'under',
  'below',
  'less than',
  'cheaper than',
  'up to',
  'at most',
  'no more than',
  'not more than',
  'max',
  'maximum',
  'within',
  'budget',
  'budget of',
  '<',
  '<=',
]

/** "over €300" and the like: the price is at least N (inclusive, as the price filter is). */
const MIN_PHRASES = [
  'over',
  'above',
  'more than',
  'at least',
  'no less than',
  'not less than',
  'min',
  'minimum',
  'from',
  '>',
  '>=',
]

/**
 * Words that negate what follows ("not nordic", "don't want nordic"): the negated words are not
 * used. "t" is what is left of "n't" once the apostrophe is a separator.
 */
const NEGATIONS = new Set(['not', 'no', 'without', 'except', 'excluding', 'non', 't', 'neither'])

/** "not nordic or modern", "neither nordic nor modern": the negation covers the whole list. */
const NEGATED_LIST_JOINERS = new Set(['or', 'nor'])

const CURRENCY = new Set(['€', 'eur', 'euro', 'euros'])

/**
 * Words that multiply the number before them ("2 thousand", "2 k"). The price form has no such
 * notation, so a price written with one is reported as not used instead of read as 2 €.
 */
const MULTIPLIERS = new Set(['k', 'thousand', 'thousands', 'million', 'millions'])

/** A plain number, as the price form reads it ("500", "499,99"); "1k" or "2x" is not one. */
const PLAIN_NUMBER = /^\d+(?:[.,]\d+)*$/

/** Words that carry no filter: skipped without being reported as ignored. */
const FILLER = new Set([
  'a', 'an', 'the', 'i', 'im', 'm', 's', 'me', 'my', 'we', 'our', 'us', 'you', 'want', 'wants',
  'need', 'needs', 'looking', 'look', 'search', 'searching', 'for', 'show', 'find', 'get',
  'give', 'some', 'something', 'anything', 'any', 'with', 'in', 'of', 'on', 'and', 'or', 'to',
  'at', 'is', 'are', 'it', 'that', 'this', 'please', 'style', 'styled', 'room', 'rooms',
  'furniture', 'item', 'items', 'thing', 'things', 'stuff', 'cost', 'costs', 'costing',
  'priced', 'price', 'prices', 'only', 'just', 'like', 'would', 'can', 'be', 'from',
  // The ends of "I'd", "I'll", "I've", "we're" once the apostrophe is a separator.
  'd', 'll', 've', 're',
  // The first half of "don't", "doesn't"...: the "t" that follows is a negation.
  'don', 'doesn', 'isn', 'aren', 'won', 'didn',
])

type Term =
  | { facet: 'style' | 'room'; value: string }
  | { facet: 'category'; value: ItemCategory }

type PriceKind = 'min' | 'max'

/** A price bound and the words it came from (reported as ignored if it is dropped). */
interface Bound {
  kind: PriceKind
  cents: number
  words: string[]
}

/** One step of the reading: what was found at `start` and where the next step begins. */
type Unit =
  | { type: 'term'; term: Term; words: string[]; end: number }
  | { type: 'price'; bounds: Bound[]; words: string[]; end: number }
  | { type: 'bad-price'; words: string[]; end: number }

/**
 * Lower case, numbers ("499,99" and "1 000" stay one token), letters (any alphabet) and the symbols
 * € < > <= >=. A number glued to letters stays one token ("1k", "2x"), so it is never read as a
 * plain price; only a currency word is split off ("500eur" is "500 eur"). A dash between two prices
 * ("300-500", "€300 – €500") reads as "to"; any other punctuation is a separator, so "living-room"
 * is "living room".
 */
function tokenize(text: string): string[] {
  // "1 000" (a space, or the no-break spaces of a pt-PT price, between thousands) is 1000.
  const joined = text.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1')
  const raw = (joined.toLowerCase().match(/\d+(?:[.,]\d+)*\p{L}*|\p{L}+|[<>]=?|[€\-–]/gu) ?? []).flatMap(
    (token) => {
      const glued = /^(\d+(?:[.,]\d+)*)(\p{L}+)$/u.exec(token)
      return glued !== null && CURRENCY.has(glued[2]!) ? [glued[1]!, glued[2]!] : [token]
    },
  )
  const isNumberAt = (index: number, step: 1 | -1) => {
    let i = index + step
    while (i >= 0 && i < raw.length && CURRENCY.has(raw[i]!)) i += step
    return i >= 0 && i < raw.length && /^\d/.test(raw[i]!)
  }
  return raw.flatMap((token, index) => {
    if (token !== '-' && token !== '–') return [token]
    return isNumberAt(index, -1) && isNumberAt(index, 1) ? ['to'] : []
  })
}

const words = (phrase: string) => phrase.split(' ')

/** Every term phrase (as a space-joined key) for the catalog's tags and the categories. */
function termTable(vocabulary: FilterVocabulary): Map<string, Term> {
  const table = new Map<string, Term>()
  for (const category of ITEM_CATEGORIES) {
    for (const word of CATEGORY_WORDS[category]) table.set(word, { facet: 'category', value: category })
  }
  // Tags come from the data, so they win over a category word with the same spelling.
  for (const facet of ['style', 'room'] as const) {
    for (const tag of vocabulary[facet]) {
      const phrase = tag.replaceAll('-', ' ')
      table.set(phrase, { facet, value: tag })
      table.set(`${phrase}s`, { facet, value: tag })
    }
  }
  for (const [synonym, tag] of Object.entries(TAG_SYNONYMS)) {
    for (const facet of ['style', 'room'] as const) {
      if (vocabulary[facet].includes(tag)) table.set(synonym, { facet, value: tag })
    }
  }
  return table
}

/** The longest phrase of `phrases` that starts at `start`, as its word count (0 for none). */
function matchPhrase(tokens: string[], start: number, phrases: string[]): number {
  let best = 0
  for (const phrase of phrases) {
    const parts = words(phrase)
    if (parts.length > best && parts.every((part, i) => tokens[start + i] === part)) {
      best = parts.length
    }
  }
  return best
}

/**
 * A price at `start`, with any currency around it ("€500", "500 euros"). Null when there is no
 * number there; `cents` null when the number is not a valid price ("1,000", too large) or is not
 * plain ("1k", "2 thousand"): what was meant is unclear, so it is not guessed (AT-4).
 */
function readPrice(tokens: string[], start: number): { cents: number | null; end: number } | null {
  let i = start
  while (i < tokens.length && CURRENCY.has(tokens[i]!)) i++
  const token = tokens[i]
  if (token === undefined || !/^\d/.test(token)) return null
  const parsed = PLAIN_NUMBER.test(token) ? parsePriceInput(token) : null
  let plain = true
  i++
  while (i < tokens.length && CURRENCY.has(tokens[i]!)) i++
  if (i < tokens.length && MULTIPLIERS.has(tokens[i]!)) {
    plain = false
    i++
    while (i < tokens.length && CURRENCY.has(tokens[i]!)) i++
  }
  return { cents: plain && typeof parsed === 'number' ? parsed : null, end: i }
}

/**
 * A range at `start`: "between N and M", "from N to M", "N to M" (and "N-M"). The two ends can
 * come in either order. Null when there is no range there.
 */
function readRange(tokens: string[], start: number): Unit | null {
  const opener = tokens[start] === 'between' || tokens[start] === 'from' ? 1 : 0
  const low = readPrice(tokens, start + opener)
  if (low === null) return null
  const joiner = tokens[low.end]
  const joins = opener === 0 || tokens[start] === 'from' ? joiner === 'to' : joiner === 'and' || joiner === 'to'
  if (!joins) return null
  const high = readPrice(tokens, low.end + 1)
  if (high === null) return null
  const used = tokens.slice(start, high.end)
  if (low.cents === null || high.cents === null) return { type: 'bad-price', words: used, end: high.end }
  return {
    type: 'price',
    bounds: [
      { kind: 'min', cents: Math.min(low.cents, high.cents), words: used },
      { kind: 'max', cents: Math.max(low.cents, high.cents), words: used },
    ],
    words: used,
    end: high.end,
  }
}

/** A comparison at `start`: "under €500", "at least 300". Null when there is none there. */
function readComparison(tokens: string[], start: number): Unit | null {
  const maxLength = matchPhrase(tokens, start, MAX_PHRASES)
  const minLength = matchPhrase(tokens, start, MIN_PHRASES)
  if (maxLength === 0 && minLength === 0) return null
  // "no more than" (max) is longer than "more than" (min), so the longest phrase decides.
  const kind: PriceKind = maxLength >= minLength ? 'max' : 'min'
  const price = readPrice(tokens, start + Math.max(maxLength, minLength))
  if (price === null) return null
  const used = tokens.slice(start, price.end)
  if (price.cents === null) return { type: 'bad-price', words: used, end: price.end }
  return { type: 'price', bounds: [{ kind, cents: price.cents, words: used }], words: used, end: price.end }
}

/** A tag or category phrase at `start`, longest first ("living room" before "room"). */
function readTerm(tokens: string[], start: number, table: Map<string, Term>, longest: number): Unit | null {
  for (let length = Math.min(longest, tokens.length - start); length > 0; length--) {
    const used = tokens.slice(start, start + length)
    const term = table.get(used.join(' '))
    if (term !== undefined) return { type: 'term', term, words: used, end: start + length }
  }
  return null
}

/** Adds `value` once, keeping the order of the sentence. */
function addOnce<T>(list: T[], value: T) {
  if (!list.includes(value)) list.push(value)
}

/**
 * US-16: the filters a sentence asks for. Tags and categories are matched as whole words
 * ("bedroom" is a room type, not the bed category); several values of one facet are all kept,
 * which the catalog reads as OR within the facet and AND across facets (AT-3). Prices are
 * inclusive, like the price filter: "under €500" is at most 500 € (AT-1). Anything ambiguous is
 * dropped and reported in `ignored` instead of guessed: a negated word ("not nordic"), a bare
 * number, two different categories, two different bounds of one kind, or a minimum above the
 * maximum. A sentence that gives no filter at all is `not-understood` (AT-4).
 */
export function parseFilterSentence(text: string, vocabulary: FilterVocabulary): SentenceResult {
  const tokens = tokenize(text)
  if (tokens.length === 0) return { ok: false, reason: 'empty' }

  const table = termTable(vocabulary)
  const longest = Math.max(...[...table.keys()].map((key) => words(key).length))
  const readUnit = (start: number): Unit | null =>
    readRange(tokens, start) ?? readComparison(tokens, start) ?? readTerm(tokens, start, table, longest)

  const style: string[] = []
  const room: string[] = []
  const categories: { value: ItemCategory; words: string[] }[] = []
  const bounds: Bound[] = []
  const ignored: string[] = []

  let i = 0
  while (i < tokens.length) {
    const token = tokens[i]!
    // A phrase that starts with a negation word ("no more than 500") is read as a whole first.
    const unit = readUnit(i)
    if (unit === null && NEGATIONS.has(token)) {
      // The next unit after any filler ("not a nordic", "don't want nordic") is not used.
      let next = i + 1
      while (next < tokens.length && FILLER.has(tokens[next]!)) next++
      const negated = readUnit(next)
      if (negated !== null) {
        // Reported without the filler between ("not nordic"); a lone "t" would mean nothing.
        if (token !== 't') ignored.push(token)
        ignored.push(...negated.words)
        i = negated.end
        // "not nordic or modern" means neither: the rest of an or-list is not used either.
        while (i < tokens.length && NEGATED_LIST_JOINERS.has(tokens[i]!)) {
          const listed = readUnit(i + 1)
          if (listed === null) break
          ignored.push(tokens[i]!, ...listed.words)
          i = listed.end
        }
        continue
      }
    }
    if (unit === null) {
      if (!FILLER.has(token) && !CURRENCY.has(token) && !NEGATIONS.has(token)) ignored.push(token)
      i++
      continue
    }
    if (unit.type === 'bad-price') ignored.push(...unit.words)
    if (unit.type === 'price') bounds.push(...unit.bounds)
    if (unit.type === 'term') {
      const { term } = unit
      if (term.facet === 'style') addOnce(style, term.value)
      if (term.facet === 'room') addOnce(room, term.value)
      if (term.facet === 'category') categories.push({ value: term.value, words: unit.words })
    }
    i = unit.end
  }

  const query: ListItemsQuery = {}

  // One category per query (the catalog filters by one): two different ones are not guessed.
  const distinctCategories = new Set(categories.map((category) => category.value))
  if (distinctCategories.size === 1) query.category = categories[0]!.value
  else for (const category of categories) ignored.push(...category.words)

  // One bound of each kind: two different maxima (or minima) are not guessed.
  const boundOf = (kind: PriceKind): number | undefined => {
    const ofKind = bounds.filter((bound) => bound.kind === kind)
    if (new Set(ofKind.map((bound) => bound.cents)).size === 1) return ofKind[0]!.cents
    for (const bound of ofKind) for (const word of bound.words) ignored.push(word)
    return undefined
  }
  const minPriceCents = boundOf('min')
  const maxPriceCents = boundOf('max')
  if (minPriceCents !== undefined && maxPriceCents !== undefined && minPriceCents > maxPriceCents) {
    // A minimum above the maximum matches nothing: report both instead of picking one.
    for (const bound of bounds) ignored.push(...bound.words)
  } else {
    if (minPriceCents !== undefined) query.minPriceCents = minPriceCents
    if (maxPriceCents !== undefined) query.maxPriceCents = maxPriceCents
  }

  if (style.length > 0) query.style = style
  if (room.length > 0) query.room = room

  if (Object.keys(query).length === 0) return { ok: false, reason: 'not-understood' }
  return { ok: true, query, ignored: [...new Set(ignored)] }
}
