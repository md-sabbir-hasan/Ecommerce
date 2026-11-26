-- CreateEnum
CREATE TYPE "IncompleteOrderStatus" AS ENUM ('NEW', 'CONTACTED', 'CONFIRMED', 'CONVERTED', 'CANCELLED');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "clientEventId" TEXT,
ADD COLUMN     "courierConsignmentId" TEXT,
ADD COLUMN     "courierPayload" JSONB,
ADD COLUMN     "courierProvider" TEXT,
ADD COLUMN     "courierStatus" TEXT,
ADD COLUMN     "courierTrackingCode" TEXT,
ADD COLUMN     "dispatchedAt" TIMESTAMP(3),
ADD COLUMN     "ipAddress" TEXT;

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "landingContent" JSONB;

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "announcementText" TEXT,
ADD COLUMN     "fbPixelId" TEXT,
ADD COLUMN     "ga4MeasurementId" TEXT,
ADD COLUMN     "gtmId" TEXT,
ADD COLUMN     "steadfastEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "telegramEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "whatsappNumber" TEXT;

-- CreateTable
CREATE TABLE "incomplete_orders" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT,
    "customerName" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "district" TEXT,
    "deliveryArea" "DeliveryArea",
    "note" TEXT,
    "items" JSONB,
    "subtotal" DECIMAL(10,2),
    "deliveryCharge" DECIMAL(10,2),
    "total" DECIMAL(10,2),
    "status" "IncompleteOrderStatus" NOT NULL DEFAULT 'NEW',
    "callAttempts" INTEGER NOT NULL DEFAULT 0,
    "callNotes" TEXT,
    "lastCalledAt" TIMESTAMP(3),
    "convertedOrderId" TEXT,
    "source" TEXT DEFAULT 'checkout_form',
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incomplete_orders_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "incomplete_orders_sessionId_idx" ON "incomplete_orders"("sessionId");

-- CreateIndex
CREATE INDEX "incomplete_orders_phone_idx" ON "incomplete_orders"("phone");

-- CreateIndex
CREATE INDEX "incomplete_orders_status_idx" ON "incomplete_orders"("status");

-- CreateIndex
CREATE INDEX "incomplete_orders_createdAt_idx" ON "incomplete_orders"("createdAt");
