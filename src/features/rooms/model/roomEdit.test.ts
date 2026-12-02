import { describe, expect, it } from 'vitest'

import {
  describeItemsOutside,
  findItemsOutside,
  hasItemsOutside,
} from './roomEdit'

const room = { widthCm: 400, lengthCm: 300 }
const smaller = { widthCm: 300, lengthCm: 300 }
const renamed = { ...room }

const sofa = {
  name: 'Sofa',
  widthCm: 50,
  depthCm: 50,
  xCm: 375,
  yCm: 150,
  rotationDeg: 0,
}
const rug = {
  name: 'Rug',
  widthCm: 40,
  depthCm: 40,
  xCm: 200,
  yCm: 150,
  rotationDeg: 0,
}

describe('findItemsOutside (US-04 AT-4)', () => {
  it('reports a placed item the smaller dimensions would push outside', () => {
    const report = findItemsOutside([sofa, rug], [], room, smaller)

    expect(report.placed).toEqual(['Sofa'])
    expect(report.layouts).toEqual([])
  })

  it('leaves an item that still fits the smaller room', () => {
    const report = findItemsOutside([rug], [], room, smaller)

    expect(report).toEqual({ placed: [], layouts: [] })
  })

  it('does not report an item that is already outside the current room', () => {
    const alreadyOutside = { ...sofa, xCm: 500 }

    expect(findItemsOutside([alreadyOutside], [], room, smaller).placed).toEqual([])
  })

  it('does not report an item that ends exactly on the new boundary', () => {
    const onBoundary = { ...sofa, xCm: 275 }

    expect(findItemsOutside([onBoundary], [], room, smaller).placed).toEqual([])
  })

  it('takes rotation into account', () => {
    // 100x40 centred at (350, 150) fits the 400x300 room at 90 degrees, but not the 300x300 one.
    const rotated = { ...sofa, widthCm: 100, depthCm: 40, xCm: 350, rotationDeg: 90 }

    expect(findItemsOutside([rotated], [], room, smaller).placed).toEqual(['Sofa'])
  })

  it('reports nothing when the dimensions do not change, as on a rename', () => {
    expect(findItemsOutside([sofa, rug], [], room, renamed)).toEqual({ placed: [], layouts: [] })
  })

  it('names only the saved layouts that have an item pushed outside', () => {
    const report = findItemsOutside(
      [],
      [
        { name: 'Evening plan', items: [rug] },
        { name: 'Corner plan', items: [sofa] },
      ],
      room,
      smaller,
    )

    expect(report.placed).toEqual([])
    expect(report.layouts).toEqual(['Corner plan'])
  })

  it('does not name a layout whose items are already outside', () => {
    const report = findItemsOutside(
      [],
      [{ name: 'Old plan', items: [{ ...sofa, xCm: 500 }] }],
      room,
      smaller,
    )

    expect(report.layouts).toEqual([])
  })

  it('reports the current plan and the saved layouts together', () => {
    expect(
      findItemsOutside([sofa], [{ name: 'Corner plan', items: [sofa] }], room, smaller),
    ).toEqual({ placed: ['Sofa'], layouts: ['Corner plan'] })
  })
})

describe('hasItemsOutside', () => {
  it('is false for an empty report', () => {
    expect(hasItemsOutside({ placed: [], layouts: [] })).toBe(false)
  })

  it('is true when a placed item would be outside', () => {
    expect(hasItemsOutside({ placed: ['Sofa'], layouts: [] })).toBe(true)
  })

  it('is true when a saved layout would have an item outside', () => {
    expect(hasItemsOutside({ placed: [], layouts: ['Corner plan'] })).toBe(true)
  })
})

describe('describeItemsOutside (US-04 AT-4)', () => {
  it('says nothing for an empty report', () => {
    expect(describeItemsOutside({ placed: [], layouts: [] })).toEqual([])
  })

  it('uses the singular for one placed item', () => {
    expect(describeItemsOutside({ placed: ['Sofa'], layouts: [] })).toEqual([
      '1 placed item would be outside the room (Sofa).',
    ])
  })

  it('uses the plural for several placed items', () => {
    expect(describeItemsOutside({ placed: ['Sofa', 'Rug'], layouts: [] })).toEqual([
      '2 placed items would be outside the room (Sofa, Rug).',
    ])
  })

  it('uses the singular for one saved layout', () => {
    expect(describeItemsOutside({ placed: [], layouts: ['Corner plan'] })).toEqual([
      '1 saved layout has items that would be outside (Corner plan).',
    ])
  })

  it('uses the plural for several saved layouts', () => {
    expect(describeItemsOutside({ placed: [], layouts: ['Corner', 'Evening'] })).toEqual([
      '2 saved layouts have items that would be outside (Corner, Evening).',
    ])
  })

  it('gives one sentence per part of the report', () => {
    expect(describeItemsOutside({ placed: ['Sofa'], layouts: ['Corner plan'] })).toEqual([
      '1 placed item would be outside the room (Sofa).',
      '1 saved layout has items that would be outside (Corner plan).',
    ])
  })

  it('lists at most three names, then how many more', () => {
    expect(
      describeItemsOutside({
        placed: ['Sofa', 'Rug', 'Lamp', 'Chair', 'Desk'],
        layouts: [],
      }),
    ).toEqual(['5 placed items would be outside the room (Sofa, Rug, Lamp and 2 more).'])
  })
})
