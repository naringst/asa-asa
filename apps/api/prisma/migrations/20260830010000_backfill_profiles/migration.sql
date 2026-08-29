-- Backfill profiles for auth users created before the on_auth_user_created trigger existed
INSERT INTO "profiles" ("id", "email", "nickname", "role", "updated_at")
SELECT
  u."id",
  COALESCE(u."email", ''),
  COALESCE(
    NULLIF(trim(u."raw_user_meta_data"->>'nickname'), ''),
    NULLIF(split_part(COALESCE(u."email", ''), '@', 1), ''),
    'member'
  ),
  'member',
  now()
FROM "auth"."users" u
LEFT JOIN "profiles" p ON p."id" = u."id"
WHERE p."id" IS NULL;
