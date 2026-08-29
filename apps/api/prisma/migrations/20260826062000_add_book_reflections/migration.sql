-- CreateTable
CREATE TABLE "book_reflections" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "monthly_book_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "visibility" "answer_visibility" NOT NULL DEFAULT 'private',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "book_reflections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "book_reflections_monthly_book_id_idx" ON "book_reflections"("monthly_book_id");

-- CreateIndex
CREATE INDEX "book_reflections_user_id_idx" ON "book_reflections"("user_id");

-- CreateIndex
CREATE INDEX "book_reflections_monthly_book_id_visibility_idx" ON "book_reflections"("monthly_book_id", "visibility");

-- CreateIndex
CREATE UNIQUE INDEX "book_reflections_monthly_book_id_user_id_key" ON "book_reflections"("monthly_book_id", "user_id");

-- AddForeignKey
ALTER TABLE "book_reflections" ADD CONSTRAINT "book_reflections_monthly_book_id_fkey" FOREIGN KEY ("monthly_book_id") REFERENCES "monthly_books"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "book_reflections" ADD CONSTRAINT "book_reflections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Row level security
ALTER TABLE "book_reflections" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "book_reflections_select_own_or_public"
ON "book_reflections"
FOR SELECT
TO authenticated
USING ("user_id" = auth.uid() OR "visibility" = 'public');

CREATE POLICY "book_reflections_insert_own"
ON "book_reflections"
FOR INSERT
TO authenticated
WITH CHECK ("user_id" = auth.uid());

CREATE POLICY "book_reflections_update_own"
ON "book_reflections"
FOR UPDATE
TO authenticated
USING ("user_id" = auth.uid())
WITH CHECK ("user_id" = auth.uid());

CREATE POLICY "book_reflections_delete_own"
ON "book_reflections"
FOR DELETE
TO authenticated
USING ("user_id" = auth.uid());
