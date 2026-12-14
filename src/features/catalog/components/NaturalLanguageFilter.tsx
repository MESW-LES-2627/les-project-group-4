'use client'

import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  parseFilterSentence,
  SENTENCE_NOT_UNDERSTOOD,
  type FilterVocabulary,
} from '@/features/catalog/model/naturalLanguage'
import type { ListItemsQuery } from '@/features/catalog/schema'

type Outcome = { kind: 'applied'; ignored: string[] } | { kind: 'not-understood' } | null

/**
 * US-16: a sentence box ("Nordic bedroom under €500"). Submitting it turns the sentence into
 * catalog filters with parseFilterSentence and hands them to `onApply`; that is all it can do
 * (AT-5). A sentence that gives no filter changes nothing and says so (AT-4; US-18 adds the
 * full fallback). Words that were not used are listed, so nothing looks understood that was not.
 */
export function NaturalLanguageFilter({
  vocabulary,
  onApply,
}: {
  vocabulary: FilterVocabulary
  onApply: (query: ListItemsQuery) => void
}) {
  const [text, setText] = useState('')
  const [outcome, setOutcome] = useState<Outcome>(null)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = parseFilterSentence(text, vocabulary)
    if (!result.ok) {
      // An empty box is not a sentence: nothing to apply and nothing to report.
      setOutcome(result.reason === 'empty' ? null : { kind: 'not-understood' })
      return
    }
    setOutcome({ kind: 'applied', ignored: result.ignored })
    onApply(result.query)
  }

  const showsMessage =
    outcome?.kind === 'not-understood' || (outcome?.kind === 'applied' && outcome.ignored.length > 0)
  const messageId = showsMessage ? 'filter-sentence-message' : undefined

  return (
    <form aria-label="Filters from a sentence" onSubmit={submit} className="grid gap-2">
      <Label htmlFor="filter-sentence">Describe what you want</Label>
      <div className="flex gap-2">
        <Input
          id="filter-sentence"
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            // The message was about the sentence that was submitted, not this one.
            setOutcome(null)
          }}
          placeholder="e.g. Nordic bedroom under €500"
          autoComplete="off"
          aria-describedby={messageId}
        />
        <Button type="submit">
          Apply
        </Button>
      </div>
      {outcome?.kind === 'not-understood' && (
        <p id={messageId} role="alert" className="text-sm text-destructive">
          {SENTENCE_NOT_UNDERSTOOD}
        </p>
      )}
      {outcome?.kind === 'applied' && outcome.ignored.length > 0 && (
        <p id={messageId} role="status" className="text-sm text-muted-foreground">
          Not used: {outcome.ignored.join(', ')}.
        </p>
      )}
    </form>
  )
}
