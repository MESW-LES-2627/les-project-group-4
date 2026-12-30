import { ArrowUp } from 'lucide-react'
import Link from 'next/link'

const FOOTER_LINK_CLASS = [
  'relative inline-flex w-fit items-center text-sm text-muted-foreground',
  'transition-[color,opacity] duration-150 ease-[var(--ease-out)] hover:text-foreground active:opacity-70',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:content-['']",
  'hover:after:scale-x-100 motion-safe:after:transition-transform motion-safe:after:duration-150 motion-safe:after:ease-[var(--ease-out)]',
].join(' ')

// A faint, uniform floor-plan grid fades into the footer, echoing the 2D plan preview.
// Keep all lines the same weight so none reads as a stray divider across the content.
const FOOTER_GRID_STYLE = {
  backgroundImage: [
    'linear-gradient(to right, color-mix(in oklch, var(--border), transparent 45%) 1px, transparent 1px)',
    'linear-gradient(to bottom, color-mix(in oklch, var(--border), transparent 45%) 1px, transparent 1px)',
  ].join(', '),
  backgroundSize: '20px 20px, 20px 20px',
  maskImage: 'linear-gradient(to bottom, black, transparent 92%)',
  WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 92%)',
}

/** Landing page footer: brand promise, grouped links and meta bar. */
export function LandingFooter() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-border bg-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={FOOTER_GRID_STYLE}
      />

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
        <div className="grid gap-10 py-12 sm:py-14 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-16">
          <div className="grid content-start gap-4">
            <Link
              href="/"
              className="inline-flex w-fit items-center text-lg font-bold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              FurniMi
              <span
                className="ml-1 inline-block size-1.5 -translate-y-1.5 rounded-xs bg-brand"
                aria-hidden="true"
              />
            </Link>
            <div className="grid gap-2">
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                Plan your room at true scale and keep the budget in view before you buy.
              </p>
              <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
                Catalog items, prices and nearby stores are sample data.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:gap-x-16">
            <nav aria-labelledby="footer-plan-heading" className="grid content-start gap-3">
              <h3
                id="footer-plan-heading"
                className="text-xs font-semibold tracking-[0.12em] text-foreground uppercase"
              >
                Plan
              </h3>
              <ul className="grid justify-items-start gap-2.5">
                <li>
                  <Link href="/rooms/new" className={FOOTER_LINK_CLASS}>
                    Create a room
                  </Link>
                </li>
                <li>
                  <Link href="/rooms" className={FOOTER_LINK_CLASS}>
                    My rooms
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-explore-heading" className="grid content-start gap-3">
              <h3
                id="footer-explore-heading"
                className="text-xs font-semibold tracking-[0.12em] text-foreground uppercase"
              >
                Explore
              </h3>
              <ul className="grid justify-items-start gap-2.5">
                <li>
                  <Link href="/catalog" className={FOOTER_LINK_CLASS}>
                    Catalog
                  </Link>
                </li>
                <li>
                  <Link href="#landing-how-heading" className={FOOTER_LINK_CLASS}>
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="#landing-features-heading" className={FOOTER_LINK_CLASS}>
                    Features
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p>
            © 2026–27 FurniMi
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            A FEUP LES project by Francisca Portugal, João Cordeiro, Nicolas Ishola
          </p>
          <Link
            href="#top"
            className="group inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap font-medium transition-colors duration-150 ease-[var(--ease-out)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Back to top
            <ArrowUp
              className="size-3.5 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-[var(--ease-out)] motion-safe:group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </footer>
  )
}
