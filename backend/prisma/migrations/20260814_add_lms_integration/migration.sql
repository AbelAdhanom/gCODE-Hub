-- CreateSyncLog model for LMS sync status tracking (GCH-145, GCH-148, GCH-152)
CREATE TABLE "sync_logs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "startTime" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endTime" TIMESTAMPTZ,
  "status" VARCHAR(50) NOT NULL,
  "message" TEXT,
  "errorMessage" TEXT,
  "itemsProcessed" INTEGER NOT NULL DEFAULT 0,
  "itemsSucceeded" INTEGER NOT NULL DEFAULT 0,
  "itemsFailed" INTEGER NOT NULL DEFAULT 0,
  "duration" INTEGER,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "sync_logs_pkey" PRIMARY KEY ("id")
);

-- Add LMS integration fields to courses table (GCH-145, GCH-146)
ALTER TABLE "courses" ADD COLUMN "lmsCourseid" VARCHAR(255);
ALTER TABLE "courses" ADD COLUMN "lmsTrainerId" VARCHAR(255);
ALTER TABLE "courses" ADD COLUMN "lastSyncedAt" TIMESTAMPTZ;
ALTER TABLE "courses" ADD COLUMN "modules" TEXT;
ALTER TABLE "courses" ADD COLUMN "duration" VARCHAR(100);

-- Add enrichment fields to courses table (GCH-150)
ALTER TABLE "courses" ADD COLUMN "internalNote" TEXT;
ALTER TABLE "courses" ADD COLUMN "cpdPoints" INTEGER;
ALTER TABLE "courses" ADD COLUMN "certificationBody" VARCHAR(255);

-- Add course visibility field to courses table (GCH-151)
ALTER TABLE "courses" ADD COLUMN "isVisiblePublic" BOOLEAN NOT NULL DEFAULT true;
