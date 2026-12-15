import { SENTENCE_NOT_UNDERSTOOD } from '@/features/catalog/model/naturalLanguage'

/**
 * US-18: the honest fallback for a sentence that gives no filter. It says the sentence was not
 * understood and points to the manual filters, which stay usable, without claiming
 * understanding or inventing filters (US-18 AT-2/AT-3). The input references it through
 * aria-describedby.
 */
export function SentenceFallback({ id }: { id?: string }) {
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {SENTENCE_NOT_UNDERSTOOD}
    </p>
  )
}
