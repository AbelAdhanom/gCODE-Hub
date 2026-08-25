-- Extend consultation requests for booking and contact details.
ALTER TABLE "consultancy_requests"
  ADD COLUMN "contactPhone" VARCHAR(30),
  ADD COLUMN "preferredDate" TIMESTAMPTZ,
  ADD COLUMN "scheduledAt" TIMESTAMPTZ,
  ADD COLUMN "meetingNotes" TEXT;

CREATE INDEX "consultancy_requests_userId_idx" ON "consultancy_requests"("userId");
CREATE INDEX "consultancy_requests_status_idx" ON "consultancy_requests"("status");
CREATE INDEX "consultancy_requests_preferredDate_idx" ON "consultancy_requests"("preferredDate");
