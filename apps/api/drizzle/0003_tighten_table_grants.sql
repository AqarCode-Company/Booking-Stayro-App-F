-- Supabase grants ALL on new public tables to anon and authenticated by default.
-- RLS already denies writes, but TRUNCATE bypasses RLS and needs no policy, so the
-- grants are cut back to exactly what the policies allow. The API connects as the
-- table owner, so it is unaffected.

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;

GRANT SELECT ON public.hotels, public.rooms, public.rate_plans TO anon, authenticated;
GRANT SELECT ON public.bookings TO authenticated;
GRANT SELECT, UPDATE ON public.guests TO authenticated;

-- Keep future tables created in this schema locked down the same way.
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;
