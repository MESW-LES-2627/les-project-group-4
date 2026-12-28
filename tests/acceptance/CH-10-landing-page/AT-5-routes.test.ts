import { describe, expect, it } from 'vitest'

import { exists } from '../files'

describe(
  'AT-5 — Navigation: the rooms list and create-room routes stay in place',
  { tags: ['acceptance', 'CH-10', 'AT-5'] },
  () => {
    it('keeps /rooms and /rooms/new as separate routes', () => {
      expect(exists('src/app/rooms/page.tsx')).toBe(true)
      expect(exists('src/app/rooms/new/page.tsx')).toBe(true)
    })
  },
)
