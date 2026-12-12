-- US-17a: physical shops of the sample retailers, linked to items by `source`.
-- A store is always in a seeded city; a city with stores cannot be deleted.
-- CreateTable
CREATE TABLE "store" (
    "id" SERIAL NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "source" VARCHAR(100) NOT NULL,
    "address" VARCHAR(255) NOT NULL,
    "city_id" INTEGER NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "store_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "store_slug_key" ON "store"("slug");

-- CreateIndex
CREATE INDEX "store_source_idx" ON "store"("source");

-- AddForeignKey
ALTER TABLE "store" ADD CONSTRAINT "store_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "city"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
