#!/usr/bin/env bash
# CH-07a: prepare the dedicated browser-suite database.
#
# It only ever touches `furnimi_e2e`: the local `furnimi` database (your rooms,
# layouts and drafts) is never named here. Run it directly with `npm run e2e:db`;
# Playwright also runs it once per suite from its global setup.
#
# Locally the Postgres from docker-compose.yaml is reused and the database is
# created through the container, so no psql client is needed on the host. In CI
# the postgres service already creates `furnimi_e2e` (POSTGRES_DB), so the
# createdb step is skipped.

set -euo pipefail

E2E_DATABASE_URL="${E2E_DATABASE_URL:-postgresql://furnimi:furnimi@localhost:5432/furnimi_e2e}"

case "$E2E_DATABASE_URL" in
  *furnimi_e2e*) ;;
  *)
    echo "Refusing to reset \"$E2E_DATABASE_URL\": the e2e database must be named furnimi_e2e." >&2
    exit 1
    ;;
esac

if [ -z "${CI:-}" ]; then
  docker compose up -d --wait

  existing="$(
    docker compose exec -T db psql -U furnimi -d postgres -tAc \
      "SELECT 1 FROM pg_database WHERE datname = 'furnimi_e2e'"
  )"
  if [ "$existing" != "1" ]; then
    docker compose exec -T db createdb -U furnimi furnimi_e2e
  fi

  run_sql() {
    docker compose exec -T db psql -U furnimi -d furnimi_e2e "$@"
  }
else
  # The CI service is already healthy and POSTGRES_DB created the database.
  run_sql() {
    psql "$E2E_DATABASE_URL" "$@"
  }
fi

# Prisma 7 reads DIRECT_DATABASE_URL first (prisma.config.ts). Point both at the
# e2e URL so a developer's Supabase direct URL cannot receive these migrations.
DATABASE_URL="$E2E_DATABASE_URL" DIRECT_DATABASE_URL="$E2E_DATABASE_URL" \
  npx prisma migrate deploy

# Rooms cascade to layouts and layout items; the seeded city and item rows stay.
run_sql -v ON_ERROR_STOP=1 -c 'TRUNCATE TABLE room RESTART IDENTITY CASCADE;'

DATABASE_URL="$E2E_DATABASE_URL" DIRECT_DATABASE_URL="$E2E_DATABASE_URL" \
  npm run db:seed
