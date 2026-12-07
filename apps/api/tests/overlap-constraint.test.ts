import { randomUUID } from "node:crypto";
import type pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createClient, ensureAuthUser, ensureSeeded, hasDatabase } from "./helpers/db.js";

/**
 * Proves the database, not the API, is what prevents a double booking.
 *
 * These inserts bypass Express entirely: a raw pg client writes straight to the
 * bookings table. The overlapping one must fail with SQLSTATE 23P01, which is
 * only possible because of
 *   EXCLUDE USING gist (room_id WITH =, stay WITH &&) WHERE (status = 'confirmed')
 * on the generated half-open daterange column.
 */
describe.skipIf(!hasDatabase)("booking overlap exclusion constraint", () => {
  const guestId = randomUUID();
  let client: pg.Client;
  let roomId = "";
  let hotelId = "";
  let ratePlanId = "";
  let pricePerNight = "100.00";
  const references: string[] = [];
  let counter = 0;

  const insertBooking = (checkIn: string, checkOut: string) => {
    counter += 1;
    const reference = `STY-T${String(counter).padStart(5, "0")}`;
    references.push(reference);
    return client.query(
      `insert into bookings
         (reference, guest_id, hotel_id, room_id, rate_plan_id, check_in, check_out, nights,
          price_per_night_sar, subtotal_sar, vat_sar, total_sar)
       values ($1, $2, $3, $4, $5, $6, $7, ($7::date - $6::date), $8, $8, 0, $8)`,
      [reference, guestId, hotelId, roomId, ratePlanId, checkIn, checkOut, pricePerNight],
    );
  };

  beforeAll(async () => {
    await ensureSeeded();
    client = createClient();
    await client.connect();

    const room = await client.query<{ id: string; hotel_id: string }>(
      `select r.id, r.hotel_id
         from rooms r
         join rate_plans p on p.room_id = r.id
        where p.code = 'flex'
        order by r.id
        limit 1`,
    );
    roomId = room.rows[0]!.id;
    hotelId = room.rows[0]!.hotel_id;

    const plan = await client.query<{ id: string; price_per_night_sar: string }>(
      `select id, price_per_night_sar from rate_plans where room_id = $1 and code = 'flex'`,
      [roomId],
    );
    ratePlanId = plan.rows[0]!.id;
    pricePerNight = plan.rows[0]!.price_per_night_sar;

    await ensureAuthUser(guestId, `constraint-${guestId.slice(0, 8)}@stayro.test`, "Constraint Test");
  });

  afterAll(async () => {
    if (!client) return;
    await client.query(`delete from bookings where reference = any($1::text[])`, [references]);
    await client.query(`delete from guests where id = $1`, [guestId]);
    const authTable = await client.query<{ t: string | null }>(
      "select to_regclass('auth.users')::text as t",
    );
    if (authTable.rows[0]?.t) await client.query(`delete from auth.users where id = $1`, [guestId]);
    await client.end();
  });

  it("accepts the first stay and rejects an overlapping one", async () => {
    await expect(insertBooking("2027-03-10", "2027-03-13")).resolves.toBeDefined();

    await expect(insertBooking("2027-03-12", "2027-03-15")).rejects.toMatchObject({
      code: "23P01",
      constraint: "bookings_no_overlapping_stay",
    });
  });

  it("allows a stay that only touches the edge of the window", async () => {
    await expect(insertBooking("2027-03-13", "2027-03-15")).resolves.toBeDefined();
  });

  it("allows the same dates once the blocking booking is cancelled", async () => {
    await client.query(`update bookings set status = 'cancelled' where check_in = '2027-03-10'`);
    await expect(insertBooking("2027-03-10", "2027-03-13")).resolves.toBeDefined();
  });

  it("rejects a checkout on or before the check-in at the table level", async () => {
    await expect(insertBooking("2027-04-10", "2027-04-10")).rejects.toMatchObject({
      constraint: "bookings_dates_check",
    });
  });
});
