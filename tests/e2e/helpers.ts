import type { TestInfo } from '@playwright/test'
import { Client } from 'pg'

import { E2E_DATABASE_URL } from './env'

/**
 * A room name unique to this run and worker. Parallel workers share the e2e
 * database, so a fixed name would make them collide or read each other's rows.
 */
export function roomName(testInfo: TestInfo): string {
  return `e2e ${testInfo.project.name} ${testInfo.workerIndex} ${Date.now().toString(36)}`
}

/**
 * CH-07b: a small Postgres client for assertions the UI cannot make, such as
 * the cascade after deleting a room with a saved layout. CH-07a declares it now
 * so the later slice adds the lifecycle specs, not the infrastructure too.
 */
export async function withDb<T>(
  run: (client: Client) => Promise<T>,
): Promise<T> {
  const client = new Client({ connectionString: E2E_DATABASE_URL })

  await client.connect()
  try {
    return await run(client)
  } finally {
    await client.end()
  }
}
