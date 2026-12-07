-- No double booking, enforced by the database itself.
--
-- bookings.stay is a generated half-open daterange ([check_in, check_out)), so it
-- cannot drift from the dates it is derived from. This exclusion constraint makes
-- two *confirmed* bookings on the same room impossible to overlap: a second
-- INSERT that overlaps fails with SQLSTATE 23P01 whatever the application layer
-- believes. Cancelled bookings fall out of the constraint, so the room frees up.
--
-- btree_gist supplies the equality operator class for the uuid room_id column,
-- which GiST does not provide on its own.
CREATE EXTENSION IF NOT EXISTS btree_gist;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlapping_stay" EXCLUDE USING gist ("room_id" WITH =, "stay" WITH &&) WHERE ("status" = 'confirmed');
