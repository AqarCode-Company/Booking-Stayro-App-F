-- Staff role for the dashboard.
--
-- public.guests.role is the app-level role the API checks in /api/admin. It is
-- deliberately not a JWT claim: demoting someone takes effect on their next
-- request instead of when their token expires. RLS stays deny-by-default for
-- staff, because the dashboard talks to the Express API, which holds the
-- privileged connection; no new grants to anon or authenticated are needed.
--
ALTER TABLE "guests" ADD COLUMN "role" text DEFAULT 'guest' NOT NULL;--> statement-breakpoint
CREATE INDEX "guests_role_idx" ON "guests" USING btree ("role");--> statement-breakpoint
ALTER TABLE "guests" ADD CONSTRAINT "guests_role_check" CHECK ("guests"."role" in ('guest', 'staff'));