import { useEffect, useLayoutEffect, useRef } from 'react'

/** How long a released press waits for its click before it counts as over. */
export const RELEASE_WAIT_MS = 500

/**
 * US-08b: when to run the price filter's "apply on leaving" (third review of #91).
 *
 * Focus leaves a field on pointer DOWN, but a click needs pointer down and up on the same
 * element. Applying at once can move what is under the pointer before it is released (the
 * error line goes or comes, the list reloads) and the click is lost. So the returned
 * `leave()` applies:
 * - at once when no pointer is pressed (Tab, Enter elsewhere, a script moving focus);
 * - after the click when a pointer (mouse, finger, pen) is pressed on anything but a link;
 * - never when the press is on a link: the link leaves the page, and the catalog's own
 *   links already carry the typed range (CatalogBrowser), so applying would only cancel
 *   the navigation (history.replaceState) or move the link.
 * `commit` is read when it runs, so a click in between (e.g. "Clear filters") wins.
 */
export function useLeaveCommit(commit: () => void): () => void {
  const latestCommit = useRef(commit)
  useLayoutEffect(() => {
    latestCommit.current = commit
  })

  // The press in progress, from pointer down until its click (or RELEASE_WAIT_MS after the
  // release when no click comes). On a touch screen the browser moves the focus only after the
  // finger is lifted, between pointerup and click, so the press must last until the click.
  const press = useRef<'none' | 'link' | 'other'>('none')
  const pending = useRef(false)

  useEffect(() => {
    let releaseTimer: ReturnType<typeof setTimeout> | undefined

    function end() {
      clearTimeout(releaseTimer)
      releaseTimer = undefined
      press.current = 'none'
      if (!pending.current) return
      pending.current = false
      // Capture phase: the clicked element's own handler runs first, then this timer.
      setTimeout(() => latestCommit.current())
    }
    function down(event: Event) {
      clearTimeout(releaseTimer)
      const onLink = event.target instanceof Element && event.target.closest('a[href]') !== null
      press.current = onLink ? 'link' : 'other'
    }
    function released() {
      clearTimeout(releaseTimer)
      releaseTimer = setTimeout(end, RELEASE_WAIT_MS)
    }

    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointerup', released, true)
    document.addEventListener('pointercancel', end, true)
    document.addEventListener('click', end, true)
    return () => {
      clearTimeout(releaseTimer)
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('pointerup', released, true)
      document.removeEventListener('pointercancel', end, true)
      document.removeEventListener('click', end, true)
    }
  }, [])

  return function leave() {
    if (press.current === 'link') return
    if (press.current === 'other') {
      // Applied after this press's click (end()), so nothing moves under the pointer.
      pending.current = true
      return
    }
    latestCommit.current()
  }
}
