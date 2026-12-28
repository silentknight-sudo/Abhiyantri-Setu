-- CreateEnum
CREATE TYPE "PartnerType" AS ENUM ('WORKER', 'CONTRACTOR', 'SHOP');

-- CreateEnum
CREATE TYPE "PartnerLeadStatus" AS ENUM ('NEW', 'VERIFIED', 'ACTIVE', 'REJECTED');

-- CreateTable
CREATE TABLE "partner_lead" (
    "id" TEXT NOT NULL,
    "serial" SERIAL NOT NULL,
    "partnerType" "PartnerType" NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "trade" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "experience" TEXT NOT NULL,
    "teamSize" INTEGER,
    "source" TEXT,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "registeredBy" TEXT,
    "status" "PartnerLeadStatus" NOT NULL DEFAULT 'NEW',
    "idChecked" BOOLEAN NOT NULL DEFAULT false,
    "referenceChecked" BOOLEAN NOT NULL DEFAULT false,
    "workChecked" BOOLEAN NOT NULL DEFAULT false,
    "safetyChecked" BOOLEAN NOT NULL DEFAULT false,
    "backgroundChecked" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_lead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "partner_lead_serial_key" ON "partner_lead"("serial");

-- CreateIndex
CREATE UNIQUE INDEX "partner_lead_phone_key" ON "partner_lead"("phone");

-- CreateIndex
CREATE INDEX "partner_lead_status_idx" ON "partner_lead"("status");

-- CreateIndex
CREATE INDEX "partner_lead_trade_idx" ON "partner_lead"("trade");

