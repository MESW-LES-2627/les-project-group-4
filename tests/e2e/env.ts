/**
 * The dedicated database for the browser suite.
 *
 * It is never the local `furnimi` database: the e2e reset truncates rooms, so a
 * mistaken URL would delete real work. Override it only when Postgres is not the
 * one from docker-compose.yaml; CI sets the same value through `DATABASE_URL`.
 */
export const E2E_DATABASE_URL =
  process.env.E2E_DATABASE_URL ??
  'postgresql://furnimi:furnimi@localhost:5432/furnimi_e2e'
