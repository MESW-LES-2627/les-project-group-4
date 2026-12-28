import { describe, expect, it } from 'vitest'

import { read } from '../files'

const css = read('src/app/globals.css')
const page = read('src/app/page.tsx')

describe(
  'AT-6 — Responsive and motion-safe: no overflow layout and no reduced-motion entrance',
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

    it('uses a fluid, responsive layout without fixed-width content boxes', () => {
      expect(page).toContain('w-full max-w-5xl')
      expect(page).toContain('sm:grid-cols-2')
      expect(page).toContain('lg:grid-cols-3')
      expect(page).toContain('min-w-0')
      expect(page).not.toMatch(/\bw-\[\d{3,}px\]/)
    })
  },
)
