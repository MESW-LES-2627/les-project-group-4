import { render } from '@testing-library/react'

import HomePage from '@/app/page'

/** Renders the static landing page the way the `/` route does. */
export function renderLanding() {
  return render(<HomePage />)
}
