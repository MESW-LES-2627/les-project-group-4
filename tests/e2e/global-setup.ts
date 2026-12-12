import { execFileSync } from 'node:child_process'

import { E2E_DATABASE_URL } from './env'

/**
 * Resets the dedicated e2e database once per run, before any worker starts.
 * `db.sh` creates `furnimi_e2e` when missing, applies the migrations, truncates
 * the rooms and keeps the seeded city and item catalog.
 */
export default function globalSetup(): void {
  execFileSync('bash', ['tools/e2e/db.sh'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      DATABASE_URL: E2E_DATABASE_URL,
      E2E_DATABASE_URL,
    },
  })
}
