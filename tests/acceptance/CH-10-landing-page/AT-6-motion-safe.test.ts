import { describe, expect, it } from 'vitest'

import { read } from '../files'

const css = read('src/app/globals.css')

describe(
  'AT-6 — Motion-safe: the landing entrance respects reduced motion',
  { tags: ['acceptance', 'CH-10', 'AT-6'] },
  () => {
    it('disables the landing animation and delay under prefers-reduced-motion', () => {
      expect(css).toContain('@media (prefers-reduced-motion: no-preference)')

      const reduceStart = css.indexOf('@media (prefers-reduced-motion: reduce)')
      expect(reduceStart).toBeGreaterThan(-1)

      const reduceBlock = css.slice(reduceStart)
      expect(reduceBlock).toMatch(/\.landing-enter\s*\{[\s\S]*animation:\s*none;/)
      expect(reduceBlock).toMatch(/animation-delay:\s*0ms;/)
    })
  },
)
