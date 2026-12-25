-- CreateTable
CREATE TABLE "markets" (
    "code" VARCHAR(8) NOT NULL,
    "flag" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "default_locale" VARCHAR(8) NOT NULL,
    "countries" TEXT[],
    "phone" TEXT,
    "phone_href" TEXT,
    "email" TEXT,
    "address" TEXT[],
    "website" TEXT,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "markets_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "product_prices" (
    "id" SERIAL NOT NULL,
    "product_slug" TEXT NOT NULL,
    "market_code" VARCHAR(8) NOT NULL,
    "pack_size" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_prices_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_prices_market_code_idx" ON "product_prices"("market_code");

-- CreateIndex
CREATE UNIQUE INDEX "product_prices_product_slug_market_code_pack_size_key" ON "product_prices"("product_slug", "market_code", "pack_size");

-- AddForeignKey
ALTER TABLE "product_prices" ADD CONSTRAINT "product_prices_market_code_fkey" FOREIGN KEY ("market_code") REFERENCES "markets"("code") ON DELETE CASCADE ON UPDATE CASCADE;
