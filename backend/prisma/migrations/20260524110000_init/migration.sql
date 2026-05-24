CREATE TABLE "PracticeEvent" (
  "id" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PracticeEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PracticeEvent_createdAt_idx" ON "PracticeEvent"("createdAt");
