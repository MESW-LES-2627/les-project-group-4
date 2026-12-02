// CH-05: setup for the `components` project only (see vitest.config.mts).
// Adds the jest-dom matchers (toBeInTheDocument, toBeDisabled, toHaveValue...)
// to Vitest's expect, and removes what a test rendered before the next one starts.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => {
  cleanup()
})

// US-08b: Radix's Slider measures itself with ResizeObserver, which jsdom does not have.
// The tests drive the slider with the keyboard, so a do-nothing observer is enough.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
