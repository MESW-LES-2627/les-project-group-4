import { describe, expect, it } from 'vitest'

import { toQueryString } from '@/features/catalog/model/catalogFilters'
import { listItemsQuerySchema, readListItemsQuery } from '@/features/catalog/schema'

import { parseFilterSentence, type FilterVocabulary } from './naturalLanguage'

/** The tags of the seeded catalog (prisma/seed-data), as findTagOptions returns them. */
const vocabulary: FilterVocabulary = {
  style: ['boho', 'classic', 'industrial', 'modern', 'nordic'],
  room: ['bedroom', 'dining-room', 'kitchen', 'living-room', 'office'],
}

function parse(text: string, vocab = vocabulary) {
  return parseFilterSentence(text, vocab)
}

/** The filters of an understood sentence (fails the test when it was not understood). */
function queryOf(text: string, vocab = vocabulary) {
  const result = parse(text, vocab)
  if (!result.ok) throw new Error(`"${text}" was not understood (${result.reason})`)
  return result.query
}

describe('parseFilterSentence: the story sentence', () => {
  it('"Nordic bedroom under €500" gives style nordic, room bedroom and at most 500 €', () => {
    expect(parse('Nordic bedroom under €500')).toEqual({
      ok: true,
      query: { style: ['nordic'], room: ['bedroom'], maxPriceCents: 50000 },
      ignored: [],
    })
  })

  it('ignores case and punctuation', () => {
    expect(queryOf('NORDIC, bedroom... under €500!')).toEqual(
      queryOf('nordic bedroom under €500'),
    )
  })
})

describe('parseFilterSentence: empty and not understood', () => {
  it.each(['', '   ', '!!! ...', '\n\t'])('%j is empty', (text) => {
    expect(parse(text)).toEqual({ ok: false, reason: 'empty' })
  })

  it.each([
    'asdf qwerty',
    'something nice please',
    '€',
    'under',
    'n o r d i c',
    'furniture from ikea',
    '500',
  ])('%j is not understood', (text) => {
    expect(parse(text)).toEqual({ ok: false, reason: 'not-understood' })
  })
})

describe('parseFilterSentence: tags', () => {
  it('matches whole words: "bedroom" is a room type, not the bed category', () => {
    expect(queryOf('bedroom')).toEqual({ room: ['bedroom'] })
    expect(queryOf('armchair')).toEqual({ category: 'armchair' })
  })

  it.each([
    ['living room', ['living-room']],
    ['living-room', ['living-room']],
    ['living rooms', ['living-room']],
    ['bedrooms', ['bedroom']],
    ['dining room', ['dining-room']],
  ])('reads the room type %j', (text, room) => {
    expect(queryOf(text)).toEqual({ room })
  })

  it('keeps several values of one facet, once each, in the order typed (OR within a facet)', () => {
    expect(queryOf('nordic or modern bedroom and living room, nordic')).toEqual({
      style: ['nordic', 'modern'],
      room: ['bedroom', 'living-room'],
    })
  })

  it('reads the synonyms when the catalog has their tag', () => {
    expect(queryOf('scandinavian lounge')).toEqual({ style: ['nordic'], room: ['living-room'] })
  })

  it('does not use a synonym whose tag the catalog does not have', () => {
    const noNordic = { style: ['modern'], room: [] }
    expect(parse('scandinavian', noNordic)).toEqual({ ok: false, reason: 'not-understood' })
  })

  it('understands a tag the catalog gains without a code change', () => {
    expect(queryOf('japandi home office', { style: ['japandi'], room: ['home-office'] })).toEqual({
      style: ['japandi'],
      room: ['home-office'],
    })
  })

  it('a tag from the catalog wins over a category word with the same spelling', () => {
    expect(queryOf('storage', { style: [], room: ['storage'] })).toEqual({ room: ['storage'] })
  })
})

describe('parseFilterSentence: category', () => {
  it.each([
    ['a sofa', 'sofa'],
    ['couches', 'sofa'],
    ['beds', 'bed'],
    ['tables', 'table'],
    ['chairs', 'chair'],
    ['desks', 'desk'],
    ['armchairs', 'armchair'],
    ['wardrobes', 'storage'],
    ['lamps', 'lighting'],
  ])('%j is the category %s', (text, category) => {
    expect(queryOf(text)).toEqual({ category })
  })

  it('the same category twice is kept', () => {
    expect(queryOf('sofa, sofas')).toEqual({ category: 'sofa' })
  })

  it('two different categories are not guessed: both are reported as not used', () => {
    expect(parse('bed sofa')).toEqual({ ok: false, reason: 'not-understood' })
    expect(parse('nordic bed or sofa')).toEqual({
      ok: true,
      query: { style: ['nordic'] },
      ignored: ['bed', 'sofa'],
    })
  })
})

describe('parseFilterSentence: price', () => {
  it.each([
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
  ])('"%s 500" is a maximum of 500 € (inclusive)', (phrase) => {
    expect(queryOf(`${phrase} 500`)).toEqual({ maxPriceCents: 50000 })
  })

  it.each([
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
  ])('"%s 300" is a minimum of 300 € (inclusive)', (phrase) => {
    expect(queryOf(`${phrase} 300`)).toEqual({ minPriceCents: 30000 })
  })

  it.each(['under €500', 'under 500€', 'under 500 €', 'under € 500', 'under 500 euros', 'under 500 eur', 'price<=500'])(
    '%j reads the euro sign or word on either side',
    (text) => {
      expect(queryOf(text)).toEqual({ maxPriceCents: 50000 })
    },
  )

  it.each([
    ['under 499,99', 49999],
    ['under 499.99', 49999],
    ['under 1 000', 100000],
    ['under 1 000 €', 100000],
    ['under 1 000 €', 100000],
    ['under 1 000 000', 100000000],
  ])('%j reads the price as the price form does', (text, cents) => {
    expect(queryOf(text)).toEqual({ maxPriceCents: cents })
  })

  it.each(['under 1.000', 'under 1,000', 'under 12.345', 'under 99999999999'])(
    '%j is not a valid price: nothing is guessed',
    (text) => {
      expect(parse(text)).toEqual({ ok: false, reason: 'not-understood' })
    },
  )

  it('an invalid price is reported as not used, the rest is applied', () => {
    expect(parse('nordic under 1,000')).toEqual({
      ok: true,
      query: { style: ['nordic'] },
      ignored: ['under', '1,000'],
    })
  })

  it.each([
    'between 300 and 500',
    'between €300 and €500',
    'between 300 to 500',
    'from 300 to 500',
    '300 to 500',
    '300-500',
    '300 - 500 €',
    '€300 – €500',
    'between 500 and 300',
  ])('%j is the range 300 € to 500 €', (text) => {
    expect(queryOf(text)).toEqual({ minPriceCents: 30000, maxPriceCents: 50000 })
  })

  it('a range with an invalid end is not used', () => {
    expect(parse('between 1.000 and 2.000')).toEqual({ ok: false, reason: 'not-understood' })
  })

  it('an unfinished range is not guessed', () => {
    expect(parse('between 300 and')).toEqual({ ok: false, reason: 'not-understood' })
    expect(parse('between nordic')).toEqual({ ok: true, query: { style: ['nordic'] }, ignored: ['between'] })
    expect(parse('300 to')).toEqual({ ok: false, reason: 'not-understood' })
  })

  it('"from N and M" is a minimum; the second number alone is not used', () => {
    expect(parse('from 300 and 500')).toEqual({ ok: true, query: { minPriceCents: 30000 }, ignored: ['500'] })
  })

  it('a dash that is not between two prices is only a separator', () => {
    expect(queryOf('- nordic -')).toEqual({ style: ['nordic'] })
    expect(parse('-500')).toEqual({ ok: false, reason: 'not-understood' })
  })

  it('a word between the comparison and the number breaks it: nothing is guessed', () => {
    expect(parse('under nordic 500')).toEqual({
      ok: true,
      query: { style: ['nordic'] },
      ignored: ['under', '500'],
    })
  })

  it('a bare number is not a price', () => {
    expect(parse('nordic 500')).toEqual({ ok: true, query: { style: ['nordic'] }, ignored: ['500'] })
  })

  it('"sofa under 1k": a number glued to letters is not guessed as 1 €, it is reported', () => {
    expect(parse('sofa under 1k')).toEqual({ ok: true, query: { category: 'sofa' }, ignored: ['under', '1k'] })
  })

  it('"under 2 thousand": a number followed by k or thousand is not guessed as 2 €', () => {
    expect(parse('under 2 thousand')).toEqual({ ok: false, reason: 'not-understood' })
    expect(parse('nordic under 2 k')).toEqual({ ok: true, query: { style: ['nordic'] }, ignored: ['under', '2', 'k'] })
    expect(parse('nordic under €2 thousand euros')).toEqual({
      ok: true,
      query: { style: ['nordic'] },
      ignored: ['under', '€', '2', 'thousand', 'euros'],
    })
  })

  it.each(['under 1.5k', 'under 2 million', 'between 300 and 1k', '300-2k'])(
    '%j has an unclear price: nothing is guessed',
    (text) => {
      expect(parse(text)).toEqual({ ok: false, reason: 'not-understood' })
    },
  )

  it('a currency word glued to the number is still a price', () => {
    expect(queryOf('under 500eur')).toEqual({ maxPriceCents: 50000 })
  })

  it('other letters glued to a number are reported, not read', () => {
    expect(parse('nordic 2x')).toEqual({ ok: true, query: { style: ['nordic'] }, ignored: ['2x'] })
  })

  it('the same bound twice is kept', () => {
    expect(queryOf('under 500, max 500')).toEqual({ maxPriceCents: 50000 })
  })

  it('two different maxima are not guessed', () => {
    expect(parse('under 500 under 300')).toEqual({ ok: false, reason: 'not-understood' })
    expect(parse('nordic under 500 below 300 over 100')).toEqual({
      ok: true,
      query: { style: ['nordic'], minPriceCents: 10000 },
      ignored: ['under', '500', 'below', '300'],
    })
  })

  it('two different minima are not guessed', () => {
    expect(parse('over 100 above 200 under 500')).toEqual({
      ok: true,
      query: { maxPriceCents: 50000 },
      ignored: ['over', '100', 'above', '200'],
    })
  })

  it('a minimum above the maximum is not guessed: both are reported', () => {
    expect(parse('nordic over 600 under 300')).toEqual({
      ok: true,
      query: { style: ['nordic'] },
      ignored: ['over', '600', 'under', '300'],
    })
  })

  it('a minimum equal to the maximum is kept', () => {
    expect(queryOf('over 300 under 300')).toEqual({ minPriceCents: 30000, maxPriceCents: 30000 })
  })
})

describe('parseFilterSentence: negation', () => {
  it.each([
    ['not nordic', ['not', 'nordic']],
    ['no modern', ['no', 'modern']],
    ['without a sofa', ['without', 'sofa']],
    ['except bedroom', ['except', 'bedroom']],
    ['excluding living room', ['excluding', 'living', 'room']],
    ['non-nordic', ['non', 'nordic']],
    ["don't want nordic", ['nordic']],
    ['not under 500', ['not', 'under', '500']],
    ['not between 300 and 500', ['not', 'between', '300', 'and', '500']],
  ])('%j applies nothing it negates', (text, ignored) => {
    const result = parse(`${text} industrial`)
    expect(result).toEqual({ ok: true, query: { style: ['industrial'] }, ignored })
  })

  it('a negation with nothing to negate is skipped', () => {
    expect(parse('no thanks, nordic')).toEqual({ ok: true, query: { style: ['nordic'] }, ignored: ['thanks'] })
    expect(parse('nordic not')).toEqual({ ok: true, query: { style: ['nordic'] }, ignored: [] })
  })

  it('negates only the next filter', () => {
    expect(queryOf('not modern but nordic')).toEqual({ style: ['nordic'] })
  })

  it.each([
    ['not nordic or modern', ['not', 'nordic', 'or', 'modern']],
    ['neither nordic nor modern', ['neither', 'nordic', 'nor', 'modern']],
    ['no sofa or bed', ['no', 'sofa', 'or', 'bed']],
    ['not under 300 or over 500', ['not', 'under', '300', 'or', 'over', '500']],
  ])('%j negates the whole or-list: none of it is applied', (text, ignored) => {
    expect(parse(`${text} industrial`)).toEqual({ ok: true, query: { style: ['industrial'] }, ignored })
  })

  it('"not nordic or modern" alone leaves no filter: not understood, nothing applied', () => {
    expect(parse('not nordic or modern')).toEqual({ ok: false, reason: 'not-understood' })
    expect(parse('neither nordic nor modern')).toEqual({ ok: false, reason: 'not-understood' })
  })

  it('a negated or-list ends at the first word that is not a filter', () => {
    expect(parse('not nordic or blue modern')).toEqual({
      ok: true,
      query: { style: ['modern'] },
      ignored: ['not', 'nordic', 'blue'],
    })
  })
})

describe('parseFilterSentence: what is reported as not used', () => {
  it('lists unknown words once, in order, and leaves out filler and currency words', () => {
    expect(parse('I want a blue nordic sofa for my bedroom, blue please, euros')).toEqual({
      ok: true,
      query: { style: ['nordic'], category: 'sofa', room: ['bedroom'] },
      ignored: ['blue'],
    })
  })

  it("contractions are filler: \"I'd like a nordic sofa\" reports nothing", () => {
    expect(parse("I'd like a nordic sofa, we're moving")).toEqual({
      ok: true,
      query: { style: ['nordic'], category: 'sofa' },
      ignored: ['moving'],
    })
  })

  it('a request for a layout gives only filters; the rest is reported', () => {
    expect(parse('generate a layout and place a sofa in my bedroom')).toEqual({
      ok: true,
      query: { category: 'sofa', room: ['bedroom'] },
      ignored: ['generate', 'layout', 'place'],
    })
  })
})

describe('parseFilterSentence: the result is a valid catalog query', () => {
  it.each([
    'Nordic bedroom under €500',
    'modern or classic living room sofa between 199,99 and 1 000 €',
    'over 300',
    'kitchen chairs',
  ])('%j survives the URL and the API schema unchanged', (text) => {
    const query = queryOf(text)
    const params = new URLSearchParams(toQueryString(query))
    const parsed = listItemsQuerySchema.parse(readListItemsQuery(params))
    expect(parsed).toEqual(query)
  })
})
