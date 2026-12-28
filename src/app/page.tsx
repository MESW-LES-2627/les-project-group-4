import type { Metadata } from 'next'
import Link from 'next/link'
import { Bookmark, Check, Ruler } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'FurniMi - Plan your room before you buy',
}

// The preview is illustrative: a sample room, sample prices and a sample budget.
const PREVIEW_TOTAL_CENTS = 197_000
const PREVIEW_BUDGET_CENTS = 250_000
const PREVIEW_FILL = Math.round((PREVIEW_TOTAL_CENTS / PREVIEW_BUDGET_CENTS) * 100)

/** CH-10: a static landing page that presents FurniMi before entering the app. */
export default function HomePage() {
  const total = formatPriceCents(PREVIEW_TOTAL_CENTS)
  const budget = formatPriceCents(PREVIEW_BUDGET_CENTS)
  const previewLabel = `Illustrative true-scale 2D plan of a 4.2 by 3.1 metre living room with a sofa, coffee table, armchair, desk and shelf; all items fit. Running total ${total} of a ${budget} budget. Two saved layouts.`

  return (
    <main className="flex flex-1 flex-col">
      <section
        aria-labelledby="landing-hero-heading"
        className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-12 lg:py-20"
      >
        <div className="landing-enter grid min-w-0 gap-5">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            2D room planner
          </p>
          <h1
            id="landing-hero-heading"
            className="text-4xl font-bold tracking-tight text-balance text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.05]"
          >
            Plan your room before you buy.
          </h1>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            Enter your room&apos;s real dimensions, arrange furniture to scale, and
            see what fits and what it costs before you buy anything.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-11 px-5 text-[15px]">
              <Link href="/rooms/new">Create a room</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-11 px-5 text-[15px]">
              <Link href="/catalog">Browse catalog</Link>
            </Button>
          </div>
        </div>

        <figure className="landing-enter landing-enter-delay-1 grid min-w-0 gap-2">
          <div
            role="img"
            aria-label={previewLabel}
            className="grid gap-3 overflow-hidden rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-4"
          >
            <div aria-hidden="true" className="grid gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Ruler className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  Living room · 4.2 × 3.1 m
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
                  <Check className="size-3" aria-hidden="true" />
                  All items fit
                </span>
              </div>

              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary">
                <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:20px_20px]" />
                <div className="absolute inset-[8%] rounded-lg border-2 border-brand/45 bg-background/60">
                  <span className="absolute top-[5%] left-[3%] flex h-[24%] w-[52%] items-center justify-center rounded-md border border-brand/50 bg-brand-soft text-[10px] font-medium text-brand shadow-sm">
                    Sofa
                  </span>
                  <span className="absolute top-[40%] left-[42%] flex h-[20%] w-[28%] items-center justify-center rounded-md border border-border bg-card text-[10px] font-medium text-foreground shadow-sm">
                    Table
                  </span>
                  <span className="absolute top-[5%] right-[3%] flex h-[24%] w-[24%] items-center justify-center rounded-md border border-brand/50 bg-brand-soft text-[10px] font-medium text-brand shadow-sm">
                    Armchair
                  </span>
                  <span className="absolute bottom-[5%] left-[3%] flex h-[24%] w-[38%] items-center justify-center rounded-md border border-border bg-card text-[10px] font-medium text-foreground shadow-sm">
                    Desk
                  </span>
                  <span className="absolute right-[3%] bottom-[5%] flex h-[48%] w-[20%] items-center justify-center rounded-md border border-border bg-card text-[10px] font-medium text-foreground shadow-sm">
                    Shelf
                  </span>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div className="grid gap-1.5 rounded-lg border border-border bg-background p-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      Running total
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      of {budget} budget
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-semibold tracking-tight text-foreground">
                      {total}
                    </span>
                    <span className="text-[11px] font-medium text-success">
                      {formatPriceCents(PREVIEW_BUDGET_CENTS - PREVIEW_TOTAL_CENTS)} left
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${PREVIEW_FILL}%` }}
                    />
                  </div>
                </div>

                <div className="grid gap-1.5 rounded-lg border border-border bg-background p-2.5">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Saved layouts
                  </span>
                  <ul className="grid gap-1">
                    <li className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-foreground">
                      <Bookmark className="size-3 text-brand" aria-hidden="true" />
                      Evening setup
                    </li>
                    <li className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-foreground">
                      <Bookmark className="size-3 text-brand" aria-hidden="true" />
                      Guest setup
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <figcaption className="px-1 text-xs text-muted-foreground">
            Illustrative preview — sample room and prices.
          </figcaption>
        </figure>
      </section>
    </main>
  )
}
