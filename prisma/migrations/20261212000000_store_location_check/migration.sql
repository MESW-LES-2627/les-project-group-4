-- US-17a: the same coordinate bounds as room_location_check. Stores are seed-only today, but
-- the database still refuses a store outside the globe.
-- Prisma does not model CHECK constraints, so this lives only in the migration.
ALTER TABLE "store" ADD CONSTRAINT "store_location_check" CHECK (
  "latitude" BETWEEN -90 AND 90
  AND "longitude" BETWEEN -180 AND 180
);
