-- CreateTable
CREATE TABLE "landing_pages" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL DEFAULT 'default',
    "productId" TEXT,
    "sectionOrder" JSONB NOT NULL,
    "heroSection" JSONB NOT NULL,
    "productSection" JSONB NOT NULL,
    "benefits" JSONB NOT NULL,
    "features" JSONB NOT NULL,
    "offerSection" JSONB NOT NULL,
    "reviewsSection" JSONB NOT NULL,
    "faqSection" JSONB NOT NULL,
    "footerSection" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "landing_pages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "landing_pages_key_key" ON "landing_pages"("key");

-- AddForeignKey
ALTER TABLE "landing_pages" ADD CONSTRAINT "landing_pages_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
