-- Mirrors get_public_answers: list members' public reflections for a monthly book
CREATE OR REPLACE FUNCTION "public"."get_public_book_reflections"(p_monthly_book_id uuid)
RETURNS TABLE(id uuid, content text, created_at timestamptz, nickname text)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  select r.id, r.content, r.created_at, p.nickname
  from book_reflections r
  join profiles p on p.id = r.user_id
  where r.monthly_book_id = p_monthly_book_id
    and r.visibility = 'public'
  order by r.created_at desc;
$$;

REVOKE ALL ON FUNCTION "public"."get_public_book_reflections"(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION "public"."get_public_book_reflections"(uuid) TO authenticated;
