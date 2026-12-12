#!/usr/bin/env bash
# CH-07a: prepare the dedicated browser-suite database.
#
# It only ever touches `furnimi_e2e`: the local `furnimi` database (your rooms,
# layouts and drafts) is never named here. Run it directly with `npm run e2e:db`;
# Playwright also runs it once per suite from its global setup.
#
# Locally the default URL is the Postgres from docker-compose.yaml, so the
# database is created and reset through the container and no psql client is
# needed on the host. CI's service already creates `furnimi_e2e` (POSTGRES_DB).
# When E2E_DATABASE_URL names another Postgres, the script uses psql instead, so
# the reset and the app always point at the same database.

set -euo pipefail

DEFAULT_E2E_DATABASE_URL='postgresql://furnimi:furnimi@localhost:5432/furnimi_e2e'
E2E_DATABASE_URL="${E2E_DATABASE_URL:-$DEFAULT_E2E_DATABASE_URL}"

# Require an exact .../furnimi_e2e path. A query string such as ?schema=public
# is allowed, but `furnimi_e2e_old` must not pass.
url_without_query="${E2E_DATABASE_URL%%\?*}"
case "$url_without_query" in
  */furnimi_e2e) ;;
  *)
    echo "Refusing to reset \"$E2E_DATABASE_URL\": the e2e database must be named furnimi_e2e." >&2
    exit 1
    ;;
esac

if [ -z "${CI:-}" ] && [ "$E2E_DATABASE_URL" = "$DEFAULT_E2E_DATABASE_URL" ]; then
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
  # CI's service or an explicit URL: not the local container, so use psql.
  command -v psql >/dev/null 2>&1 || {
    echo "psql is required when E2E_DATABASE_URL is not the local Docker database." >&2
    exit 1
  }

  maintenance_url="${url_without_query%/*}/postgres"
  existing="$(
    psql "$maintenance_url" -tAc \
      "SELECT 1 FROM pg_database WHERE datname = 'furnimi_e2e'"
  )"
  if [ "$existing" != "1" ]; then
    psql "$maintenance_url" -v ON_ERROR_STOP=1 -c 'CREATE DATABASE furnimi_e2e;'
  fi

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
