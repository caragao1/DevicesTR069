-- CreateTable
CREATE TABLE "CapabilityReportShare" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "ids" TEXT[],
    "onlyDiff" BOOLEAN NOT NULL DEFAULT false,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CapabilityReportShare_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CapabilityReportShare_token_key" ON "CapabilityReportShare"("token");

-- CreateIndex
CREATE INDEX "CapabilityReportShare_expiresAt_idx" ON "CapabilityReportShare"("expiresAt");

-- AddForeignKey
ALTER TABLE "CapabilityReportShare" ADD CONSTRAINT "CapabilityReportShare_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
