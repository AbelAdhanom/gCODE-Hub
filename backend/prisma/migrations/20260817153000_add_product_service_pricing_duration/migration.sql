-- Persist the fields managed by the Products & Services admin form.
ALTER TABLE "products"
  ADD COLUMN "duration" VARCHAR(100);

ALTER TABLE "service_offerings"
  ADD COLUMN "price" DECIMAL(12,2),
  ADD COLUMN "currency" VARCHAR(10) NOT NULL DEFAULT 'ETB',
  ADD COLUMN "duration" VARCHAR(100);
