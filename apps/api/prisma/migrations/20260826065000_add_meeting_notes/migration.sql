-- CreateTable
CREATE TABLE "meeting_notes" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "monthly_book_id" UUID NOT NULL,
    "content" TEXT NOT NULL,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "meeting_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meeting_note_editors" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "monthly_book_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "granted_by" UUID NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meeting_note_editors_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meeting_notes_monthly_book_id_key" ON "meeting_notes"("monthly_book_id");

-- CreateIndex
CREATE INDEX "meeting_notes_monthly_book_id_idx" ON "meeting_notes"("monthly_book_id");

-- CreateIndex
CREATE INDEX "meeting_notes_created_by_idx" ON "meeting_notes"("created_by");

-- CreateIndex
CREATE UNIQUE INDEX "meeting_note_editors_monthly_book_id_user_id_key" ON "meeting_note_editors"("monthly_book_id", "user_id");

-- CreateIndex
CREATE INDEX "meeting_note_editors_monthly_book_id_idx" ON "meeting_note_editors"("monthly_book_id");

-- CreateIndex
CREATE INDEX "meeting_note_editors_user_id_idx" ON "meeting_note_editors"("user_id");

-- CreateIndex
CREATE INDEX "meeting_note_editors_granted_by_idx" ON "meeting_note_editors"("granted_by");

-- AddForeignKey
ALTER TABLE "meeting_notes" ADD CONSTRAINT "meeting_notes_monthly_book_id_fkey" FOREIGN KEY ("monthly_book_id") REFERENCES "monthly_books"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_notes" ADD CONSTRAINT "meeting_notes_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_note_editors" ADD CONSTRAINT "meeting_note_editors_monthly_book_id_fkey" FOREIGN KEY ("monthly_book_id") REFERENCES "monthly_books"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_note_editors" ADD CONSTRAINT "meeting_note_editors_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meeting_note_editors" ADD CONSTRAINT "meeting_note_editors_granted_by_fkey" FOREIGN KEY ("granted_by") REFERENCES "profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Permission helpers
CREATE OR REPLACE FUNCTION "is_current_user_admin"()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM "profiles"
    WHERE "profiles"."id" = auth.uid()
      AND "profiles"."role" = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION "can_manage_meeting_note"("p_monthly_book_id" UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT "is_current_user_admin"()
    OR EXISTS (
      SELECT 1
      FROM "meeting_note_editors"
      WHERE "meeting_note_editors"."monthly_book_id" = "p_monthly_book_id"
        AND "meeting_note_editors"."user_id" = auth.uid()
    );
$$;

CREATE OR REPLACE FUNCTION "grant_meeting_note_editor"(
  "p_monthly_book_id" UUID,
  "p_email" TEXT
)
RETURNS TABLE (
  "id" UUID,
  "email" TEXT,
  "nickname" TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_profile "profiles"%ROWTYPE;
BEGIN
  IF NOT "is_current_user_admin"() THEN
    RAISE EXCEPTION 'Only admins can grant meeting note editor permission';
  END IF;

  SELECT *
  INTO target_profile
  FROM "profiles"
  WHERE lower("profiles"."email") = lower(trim("p_email"))
  LIMIT 1;

  IF target_profile."id" IS NULL THEN
    RAISE EXCEPTION 'No member found for that email';
  END IF;

  INSERT INTO "meeting_note_editors" ("monthly_book_id", "user_id", "granted_by")
  VALUES ("p_monthly_book_id", target_profile."id", auth.uid())
  ON CONFLICT ("monthly_book_id", "user_id") DO UPDATE
  SET "granted_by" = EXCLUDED."granted_by";

  RETURN QUERY
  SELECT target_profile."id", target_profile."email", target_profile."nickname";
END;
$$;

-- Row level security
ALTER TABLE "meeting_notes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "meeting_note_editors" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "meeting_notes_select_authenticated"
ON "meeting_notes"
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "meeting_notes_insert_admin"
ON "meeting_notes"
FOR INSERT
TO authenticated
WITH CHECK (
  "created_by" = auth.uid() AND "can_manage_meeting_note"("monthly_book_id")
);

CREATE POLICY "meeting_notes_update_manager"
ON "meeting_notes"
FOR UPDATE
TO authenticated
USING ("can_manage_meeting_note"("monthly_book_id"))
WITH CHECK ("can_manage_meeting_note"("monthly_book_id"));

CREATE POLICY "meeting_notes_delete_admin"
ON "meeting_notes"
FOR DELETE
TO authenticated
USING ("is_current_user_admin"());

CREATE POLICY "meeting_note_editors_select_own_or_admin"
ON "meeting_note_editors"
FOR SELECT
TO authenticated
USING ("user_id" = auth.uid() OR "is_current_user_admin"());

CREATE POLICY "meeting_note_editors_insert_admin"
ON "meeting_note_editors"
FOR INSERT
TO authenticated
WITH CHECK ("granted_by" = auth.uid() AND "is_current_user_admin"());

CREATE POLICY "meeting_note_editors_update_admin"
ON "meeting_note_editors"
FOR UPDATE
TO authenticated
USING ("is_current_user_admin"())
WITH CHECK ("is_current_user_admin"());

CREATE POLICY "meeting_note_editors_delete_admin"
ON "meeting_note_editors"
FOR DELETE
TO authenticated
USING ("is_current_user_admin"());
