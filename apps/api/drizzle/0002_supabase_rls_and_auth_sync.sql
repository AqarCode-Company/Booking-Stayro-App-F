-- Row Level Security, deny by default.
--
-- Express connects with the privileged Postgres role that owns these tables, so
-- it bypasses RLS by design: the API is the only writer, and the only path the
-- guest site uses for data. RLS is the second line of defence. If the
-- publishable/anon key leaked, or a browser reached Supabase directly, the
-- reachable rows are:
--   hotels, rooms, rate_plans : readable by anon and authenticated (public catalog)
--   guests                    : own row only
--   bookings                  : own rows only
-- and nothing else. Writes from anon/authenticated are denied everywhere.
ALTER TABLE "hotels" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "rooms" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "rate_plans" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "guests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "bookings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'auth') THEN
    RAISE NOTICE 'No auth schema: skipping Supabase policies, storage bucket and auth.users sync (plain Postgres).';
    RETURN;
  END IF;

  -- Public catalog: the marketing data the guest site shows anyway.
  EXECUTE $stmt$
    CREATE POLICY "hotels_public_read" ON public.hotels
      FOR SELECT TO anon, authenticated USING (true)
  $stmt$;
  EXECUTE $stmt$
    CREATE POLICY "rooms_public_read" ON public.rooms
      FOR SELECT TO anon, authenticated USING (true)
  $stmt$;
  EXECUTE $stmt$
    CREATE POLICY "rate_plans_public_read" ON public.rate_plans
      FOR SELECT TO anon, authenticated USING (true)
  $stmt$;

  -- A guest reads and edits only their own profile row.
  EXECUTE $stmt$
    CREATE POLICY "guests_select_own" ON public.guests
      FOR SELECT TO authenticated
      USING (id = (SELECT auth.uid()))
  $stmt$;
  EXECUTE $stmt$
    CREATE POLICY "guests_update_own" ON public.guests
      FOR UPDATE TO authenticated
      USING (id = (SELECT auth.uid()))
      WITH CHECK (id = (SELECT auth.uid()))
  $stmt$;

  -- A guest reads only their own bookings. Inserts, updates and deletes are the
  -- API's job, so no policy grants them.
  EXECUTE $stmt$
    CREATE POLICY "bookings_select_own" ON public.bookings
      FOR SELECT TO authenticated
      USING (guest_id = (SELECT auth.uid()))
  $stmt$;

  -- The profile row is owned by auth.users: deleting the auth user deletes it.
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'guests_id_auth_users_fk') THEN
    ALTER TABLE public.guests
      ADD CONSTRAINT "guests_id_auth_users_fk"
      FOREIGN KEY ("id") REFERENCES auth.users ("id") ON DELETE CASCADE;
  END IF;

  -- Mirror new Supabase Auth users into public.guests. The API upserts too, so a
  -- project that skips this trigger still works; this keeps the two in step for
  -- users created elsewhere (dashboard, admin invite).
  CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
  AS $fn$
  BEGIN
    INSERT INTO public.guests (id, email, full_name)
    VALUES (
      NEW.id,
      lower(NEW.email),
      COALESCE(NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''), split_part(lower(NEW.email), '@', 1))
    )
    ON CONFLICT (id) DO UPDATE
      SET email = excluded.email,
          full_name = COALESCE(NULLIF(public.guests.full_name, ''), excluded.full_name),
          updated_at = now();
    RETURN NEW;
  END;
  $fn$;

  DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
  CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE OF email, raw_user_meta_data ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

  -- Public bucket for catalog photography (hotel and room images). Objects are
  -- world-readable, which is what a public bucket means in Supabase Storage;
  -- only the service role or the dashboard uploads into it.
  IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = 'storage') THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('catalog', 'catalog', true, 10485760, ARRAY['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml'])
    ON CONFLICT (id) DO UPDATE SET public = true;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND policyname = 'catalog_public_read') THEN
      CREATE POLICY "catalog_public_read" ON storage.objects
        FOR SELECT TO anon, authenticated
        USING (bucket_id = 'catalog');
    END IF;
  END IF;
END
$do$;
