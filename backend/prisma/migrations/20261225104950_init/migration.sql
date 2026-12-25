-- CreateTable
CREATE TABLE "locales" (
    "code" VARCHAR(8) NOT NULL,
    "native_name" TEXT NOT NULL,
    "english_name" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "short_label" TEXT NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "locales_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "dictionaries" (
    "locale_code" VARCHAR(8) NOT NULL,
    "content" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dictionaries_pkey" PRIMARY KEY ("locale_code")
);

-- CreateTable
CREATE TABLE "locale_rules" (
    "id" SERIAL NOT NULL,
    "country" CHAR(2) NOT NULL,
    "region" VARCHAR(3) NOT NULL DEFAULT '',
    "locale_code" VARCHAR(8) NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "locale_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ip_lookups" (
    "ip" TEXT NOT NULL,
    "country" CHAR(2),
    "fetched_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ip_lookups_pkey" PRIMARY KEY ("ip")
);

-- CreateIndex
CREATE INDEX "locale_rules_locale_code_idx" ON "locale_rules"("locale_code");

-- CreateIndex
CREATE UNIQUE INDEX "locale_rules_country_region_key" ON "locale_rules"("country", "region");

-- AddForeignKey
ALTER TABLE "dictionaries" ADD CONSTRAINT "dictionaries_locale_code_fkey" FOREIGN KEY ("locale_code") REFERENCES "locales"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "locale_rules" ADD CONSTRAINT "locale_rules_locale_code_fkey" FOREIGN KEY ("locale_code") REFERENCES "locales"("code") ON DELETE CASCADE ON UPDATE CASCADE;
