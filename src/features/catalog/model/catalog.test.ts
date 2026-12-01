import { describe, expect, it } from 'vitest'

import { CATEGORY_LABELS, ITEM_CATEGORIES } from './catalog'

describe('catalog helpers', () => {
  it('has every category once, in the order the seed and the API expose them', () => {
    expect(ITEM_CATEGORIES).toEqual([
      'sofa',
      'armchair',
      'bed',
      'table',
      'chair',
      'desk',
      'storage',
      'lighting',
    ])
    expect(new Set(ITEM_CATEGORIES).size).toBe(ITEM_CATEGORIES.length)
  })

  it('maps every category to its human-readable label', () => {
    expect(CATEGORY_LABELS).toEqual({
      sofa: 'Sofas',
      armchair: 'Armchairs',
      bed: 'Beds',
      table: 'Tables',
      chair: 'Chairs',
      desk: 'Desks',
      storage: 'Storage',
      lighting: 'Lighting',
    })
  })

  it('has a label for every category', () => {
    expect(Object.keys(CATEGORY_LABELS).sort()).toEqual([...ITEM_CATEGORIES].sort())
  })

  it('has no shared or blank labels', () => {
    const labels = Object.values(CATEGORY_LABELS)

    expect(new Set(labels).size).toBe(labels.length)
    expect(labels.every((label) => label.trim() !== '')).toBe(true)
  })
})
