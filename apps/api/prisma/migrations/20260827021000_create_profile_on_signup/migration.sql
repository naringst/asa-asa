CREATE OR REPLACE FUNCTION "handle_new_auth_user"()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  display_nickname TEXT;
BEGIN
  display_nickname := NULLIF(trim(NEW.raw_user_meta_data->>'nickname'), '');

  INSERT INTO "profiles" ("id", "email", "nickname", "role", "updated_at")
  VALUES (
    NEW."id",
    COALESCE(NEW."email", ''),
    COALESCE(display_nickname, split_part(COALESCE(NEW."email", ''), '@', 1), 'member'),
    'member',
    now()
  )
  ON CONFLICT ("id") DO UPDATE
  SET
    "email" = EXCLUDED."email",
    "nickname" = COALESCE(display_nickname, "profiles"."nickname"),
    "updated_at" = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "on_auth_user_created" ON "auth"."users";

CREATE TRIGGER "on_auth_user_created"
AFTER INSERT ON "auth"."users"
FOR EACH ROW
EXECUTE FUNCTION "handle_new_auth_user"();
