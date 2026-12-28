import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Bookmark,
  MapPin,
  MessageSquareText,
  Move,
  Ruler,
  Wallet,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { formatPriceCents } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'FurniMi - Plan your room before you buy',
}

// The preview mirrors the app's 2D plan and uses seeded catalog items, placed at
// true scale in a sample 4.2 x 3.1 metre living room.
const PREVIEW_ROOM = { widthCm: 420, lengthCm: 310 } as const
const PREVIEW_BUDGET_CENTS = 120_000
const PREVIEW_ITEMS = [
  {
    id: 'sofa',
    name: 'Nordic 3-seat sofa',
    widthCm: 210,
    depthCm: 90,
    priceCents: 49_900,
    xCm: 150,
    yCm: 55,
    rotationDeg: 0,
  },
  {
    id: 'table',
    name: 'Round coffee table',
    widthCm: 80,
    depthCm: 80,
    priceCents: 8_900,
    xCm: 150,
    yCm: 165,
    rotationDeg: 0,
  },
  {
    id: 'armchair',
    name: 'Reading armchair',
    widthCm: 80,
    depthCm: 85,
    priceCents: 19_900,
    xCm: 310,
    yCm: 130,
    rotationDeg: 270,
  },
  {
    id: 'desk',
    name: 'Compact writing desk',
    widthCm: 100,
    depthCm: 50,
    priceCents: 12_900,
    xCm: 80,
    yCm: 280,
    rotationDeg: 0,
  },
  {
    id: 'bookcase',
    name: '5-shelf bookcase',
    widthCm: 80,
    depthCm: 30,
    priceCents: 9_900,
    xCm: 330,
    yCm: 295,
    rotationDeg: 0,
  },
  {
    id: 'lamp',
    name: 'Arc floor lamp',
    widthCm: 40,
    depthCm: 40,
    priceCents: 7_900,
    xCm: 400,
    yCm: 30,
    rotationDeg: 0,
  },
] as const
const PREVIEW_TOTAL_CENTS = PREVIEW_ITEMS.reduce((sum, item) => sum + item.priceCents, 0)

const PLAN_GRID_STYLE = {
  backgroundImage: [
    'linear-gradient(to right, color-mix(in oklch, var(--border), transparent 35%) 1px, transparent 1px)',
    'linear-gradient(to bottom, color-mix(in oklch, var(--border), transparent 35%) 1px, transparent 1px)',
    'linear-gradient(to right, var(--border) 1px, transparent 1px)',
    'linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '20px 20px, 20px 20px, 100px 100px, 100px 100px',
}

const DIMENSION_LABEL_CLASS =
  'absolute whitespace-nowrap rounded border border-border bg-background/90 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm'

const formatMetres = (cm: number) => `${Number((cm / 100).toFixed(2))} m`

const FEATURES = [
  {
    title: 'True-scale 2D plan',
    description:
      'See your room from above at real proportions, so you can judge how furniture will actually fit.',
    icon: Ruler,
    sample: false,
  },
  {
    title: 'Drag and rotate with feedback',
    description:
      'Move and rotate items on the plan. Overlaps and out-of-bounds placements are highlighted as they happen.',
    icon: Move,
    sample: false,
  },
  {
    title: 'Running total and budget',
    description:
      "Watch the total update with every item and see what is left against the room's budget.",
    icon: Wallet,
    sample: false,
  },
  {
    title: 'Saved layouts',
    description:
      'Save more than one arrangement for a room and reopen or delete them when you want to compare.',
    icon: Bookmark,
    sample: false,
  },
  {
    title: 'Nearby sample stores',
    description:
      "See sample stores near the room's city and which catalog items they carry.",
    icon: MapPin,
    sample: true,
  },
  {
    title: 'Sentence-based catalog filters',
    description:
      'Describe what you need in a sentence and narrow the catalog by item, price, style and room type.',
    icon: MessageSquareText,
    sample: true,
  },
] as const

const STEPS = [
  {
    title: 'Enter your room',
    description:
      "Add the room's real width and length, then optionally set a budget for the plan.",
  },
  {
    title: 'Arrange furniture to scale',
    description:
      'Browse the catalog, add items to the true-scale plan and drag or rotate them until the layout works.',
  },
  {
    title: 'Check the fit and the total',
    description:
      'Confirm that everything fits, review the running total against your budget and save the layouts worth keeping.',
  },
] as const

/** CH-10: a static landing page that presents FurniMi before entering the app. */
export default function HomePage() {
  const total = formatPriceCents(PREVIEW_TOTAL_CENTS)
  const budget = formatPriceCents(PREVIEW_BUDGET_CENTS)
  const previewLabel = `Illustrative true-scale 2D plan of a 4.2 by 3.1 metre living room with a sofa, coffee table, armchair, desk and shelf; all items fit. Running total ${total} of a ${budget} budget. Two saved layouts.`

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex flex-1 flex-col">
        <section
          aria-labelledby="landing-hero-heading"
          className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center lg:gap-14 lg:py-20"
        >
          <div className="landing-enter grid min-w-0 gap-6">
            <h1
              id="landing-hero-heading"
              className="text-4xl font-bold tracking-[-0.04em] text-balance text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.02]"
            >
              Plan your room before you buy.
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              Enter your room&apos;s real dimensions, place furniture at true scale,
              and watch the total as you plan.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button asChild size="lg" className="h-11 px-5 text-[15px]">
                <Link href="/rooms/new">Create a room</Link>
              </Button>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Browse catalog
              </Link>
            </div>
          </div>

          <figure className="landing-enter landing-enter-delay-1 min-w-0">
            <div
              role="img"
              aria-label={previewLabel}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div aria-hidden="true">
                <div className="border-b border-border px-4 py-2.5 sm:px-5">
                  <span className="text-sm font-semibold text-foreground">2D plan</span>
                </div>

                <div className="relative aspect-[5/4] overflow-hidden bg-secondary">
                  <div className="absolute inset-0 opacity-70" style={PLAN_GRID_STYLE} />

                  <div
                    className="absolute border border-brand bg-brand-soft"
                    style={{ left: '8%', top: '11.25%', width: '84%', height: '77.5%' }}
                  >
                    {PREVIEW_ITEMS.map((item) => {
                      const left = (item.xCm / PREVIEW_ROOM.widthCm) * 100
                      const top = (item.yCm / PREVIEW_ROOM.lengthCm) * 100
                      const width = (item.widthCm / PREVIEW_ROOM.widthCm) * 100
                      const height = (item.depthCm / PREVIEW_ROOM.lengthCm) * 100
                      return (
                        <div key={item.id}>
                          <span
                            className="absolute border"
                            style={{
                              left: `${left}%`,
                              top: `${top}%`,
                              width: `${width}%`,
                              height: `${height}%`,
                              transform: `translate(-50%, -50%) rotate(${item.rotationDeg}deg)`,
                              backgroundColor:
                                'color-mix(in srgb, var(--ink) 16%, transparent)',
                              borderColor: 'color-mix(in srgb, var(--ink) 35%, transparent)',
                            }}
                          />
                          <span
                            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded border border-slate-300 bg-white/95 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 shadow-sm"
                            style={{ left: `${left}%`, top: `${top}%` }}
                          >
                            {item.name}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <span
                    className={DIMENSION_LABEL_CLASS}
                    style={{ left: '50%', top: '6.25%', transform: 'translate(-50%, -50%)' }}
                  >
                    {formatMetres(PREVIEW_ROOM.widthCm)}
                  </span>
                  <span
                    className={DIMENSION_LABEL_CLASS}
                    style={{
                      left: '4%',
                      top: '50%',
                      transform: 'translate(-50%, -50%) rotate(-90deg)',
                    }}
                  >
                    {formatMetres(PREVIEW_ROOM.lengthCm)}
                  </span>

                </div>

                <div className="grid divide-y divide-border border-t border-border sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] sm:divide-x sm:divide-y-0">
                  <div className="grid content-start gap-1.5 px-4 py-3 sm:px-5">
                    <span className="text-xs font-medium text-muted-foreground">
                      Running total
                    </span>
                    <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      {total}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      of {budget} budget
                    </span>
                  </div>

                  <div className="grid gap-1.5 px-4 py-3 sm:px-5">
                    <span className="text-xs font-medium text-muted-foreground">
                      Saved layouts
                    </span>
                    <ul className="grid gap-1 text-sm text-foreground">
                      <li className="flex items-center gap-1.5">
                        <Bookmark className="size-3.5 text-brand" />
                        Evening setup
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Bookmark className="size-3.5 text-brand" />
                        Guest setup
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </figure>
        </section>

        <section
          aria-labelledby="landing-features-heading"
          className="border-t border-border bg-card/50"
        >
          <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-14 sm:px-8 sm:py-16">
            <div className="grid gap-2">
              <h2
                id="landing-features-heading"
                className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Everything you need to plan a room
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                From the first measurement to the final total, FurniMi keeps the plan
                and the price list side by side.
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ title, description, icon: Icon, sample }) => (
                <li
                  key={title}
                  className="grid content-start gap-2.5 rounded-xl border border-border bg-card p-5"
                >
                  <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                  {sample ? (
                    <span className="w-fit rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      Sample data
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>

            <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border bg-background px-2 py-0.5 font-medium text-foreground">
                Sample data
              </span>
              Catalog items, prices and nearby stores are sample data.
            </p>
          </div>
        </section>

        <section aria-labelledby="landing-how-heading" className="border-t border-border">
          <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-14 sm:px-8 sm:py-16">
            <div className="grid gap-2">
              <h2
                id="landing-how-heading"
                className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                How it works
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Three steps from an empty room to a plan you can check before buying.
              </p>
            </div>

            <ol className="grid gap-4 md:grid-cols-3">
              {STEPS.map(({ title, description }, index) => (
                <li
                  key={title}
                  className="grid content-start gap-2 rounded-xl border border-border bg-card p-5"
                >
                  <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">
                    Step {index + 1}
                  </span>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          aria-labelledby="landing-cta-heading"
          className="border-t border-border bg-brand-soft/60"
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-5 px-4 py-14 sm:px-8 sm:py-16">
            <div className="grid gap-2">
              <h2
                id="landing-cta-heading"
                className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Start planning your room
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Create a room, try a few layouts and see the total before you buy.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-11 px-5 text-[15px]">
                <Link href="/rooms/new">Start your room</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-11 px-5 text-[15px]">
                <Link href="/catalog">Explore the catalog</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>FurniMi — plan your room before you buy.</p>
          <p>Catalog items, prices and nearby stores are sample data.</p>
        </div>
      </footer>
    </div>
  )
}
