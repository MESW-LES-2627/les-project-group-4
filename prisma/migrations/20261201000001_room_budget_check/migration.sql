-- US-12b: the database enforces the same budget rule as the API (updateRoomSchema): no budget
-- (NULL) or a positive number of cents. Prisma does not model CHECK constraints, so this
-- lives only in the migration (same approach as room_location_check).
ALTER TABLE "room" ADD CONSTRAINT "room_budget_check" CHECK ("budget_cents" IS NULL OR "budget_cents" > 0);
