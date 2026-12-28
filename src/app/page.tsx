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
    title: 'See every piece at true scale',
    description:
      'A true-scale 2D plan shows your room at its real proportions, so you can judge how furniture will actually fit.',
    icon: Ruler,
  },
  {
    title: 'Nudge, rotate, and see what clashes',
    description:
      'Drag and rotate items on the plan. Overlaps and out-of-bounds placements are flagged as you go.',
    icon: Move,
  },
  {
    title: 'Watch the total while you plan',
    description:
      "The running total updates with every item and sits beside the room's budget.",
    icon: Wallet,
  },
  {
    title: 'Keep the layouts worth comparing',
    description:
      'Save several layouts for one room, then reopen or delete them when you weigh up options.',
    icon: Bookmark,
  },
  {
    title: 'Check nearby stores',
    description:
      "See nearby stores around the room's city and which catalog items they carry.",
    icon: MapPin,
  },
  {
    title: 'Ask for what you need in plain words',
    description:
      'Use sentence-based filters to describe what you need and narrow the catalog by item, price, style and room type.',
    icon: MessageSquareText,
  },
] as const

const STEPS = [
  {
    title: 'Measure the room',
    description:
      "Add the room's width and length in centimetres. Set a budget if you want a ceiling for the plan.",
  },
  {
    title: 'Build the layout',
    description:
      'Add pieces from the catalog, then drag and rotate them on the plan until the room works.',
  },
  {
    title: 'Check and save',
    description:
      'Review the fit and the running total, then save the layouts you want to keep.',
  },
] as const

const FOOTER_LINK_CLASS =
  'transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** CH-10: a static landing page that presents FurniMi before entering the app. */
export default function HomePage() {
  const total = formatPriceCents(PREVIEW_TOTAL_CENTS)
  const budget = formatPriceCents(PREVIEW_BUDGET_CENTS)
  const previewLabel = `Illustrative true-scale 2D plan of a 4.2 by 3.1 metre living room with a Nordic 3-seat sofa, round coffee table, reading armchair, compact writing desk, 5-shelf bookcase and arc floor lamp; all items fit. Running total ${total} of a ${budget} budget. Two saved layouts: Evening setup and Guest setup.`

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
          <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
            <div className="grid content-start gap-3">
              <h2
                id="landing-features-heading"
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Built for rooms that are already real.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                FurniMi plans at true scale, flags what does not fit, and keeps the
                price visible while you move furniture around.
              </p>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                Catalog items, prices and nearby stores are sample data.
              </p>
            </div>

            <ul className="grid divide-y divide-border border-y border-border">
              {FEATURES.map(({ title, description, icon: Icon }) => (
                <li
                  key={title}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 py-5 sm:gap-5"
                >
                  <Icon className="mt-1 size-4 text-brand" aria-hidden="true" />
                  <div className="grid gap-1">
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="landing-how-heading" className="border-t border-border">
          <div className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
            <div className="grid content-start gap-2">
              <h2
                id="landing-how-heading"
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                How it works
              </h2>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
                Three moves from an empty room to a plan you can check.
              </p>
            </div>

            <ol className="grid gap-6 sm:grid-cols-3 sm:gap-5">
              {STEPS.map(({ title, description }, index) => (
                <li
                  key={title}
                  className="grid content-start gap-2 border-l-2 border-border pl-5 sm:border-t-2 sm:border-l-0 sm:pt-5 sm:pl-0 sm:pr-4"
                >
                  <span
                    className="text-4xl font-semibold tracking-tight text-brand/70"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, '0')}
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

        <section aria-labelledby="landing-cta-heading" className="bg-brand text-brand-ink">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-4 py-14 sm:px-8 sm:py-16 md:flex-row md:items-center md:justify-between">
            <div className="grid gap-2">
              <h2
                id="landing-cta-heading"
                className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Start with your room&apos;s dimensions.
              </h2>
              <p className="max-w-lg text-sm leading-relaxed sm:text-base">
                Create a room, try a layout and check the total before you decide.
              </p>
            </div>
            <Button
              asChild
              variant="secondary"
              size="lg"
              className="h-11 shrink-0 px-5 text-[15px]"
            >
              <Link href="/rooms/new">Create a room</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="flex items-center text-base font-bold tracking-tight text-foreground">
            FurniMi
            <span
              className="ml-1 inline-block size-1.5 -translate-y-1.5 rounded-xs bg-brand"
              aria-hidden="true"
            />
          </p>
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground"
          >
            <Link href="/rooms" className={FOOTER_LINK_CLASS}>
              My rooms
            </Link>
            <Link href="/rooms/new" className={FOOTER_LINK_CLASS}>
              New room
            </Link>
            <Link href="/catalog" className={FOOTER_LINK_CLASS}>
              Catalog
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}
