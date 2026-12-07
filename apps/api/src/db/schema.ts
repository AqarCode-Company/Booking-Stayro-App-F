import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * PostgreSQL range type used for the stay window. The value is never written by
 * the application: `bookings.stay` is a generated column derived from check_in
 * and check_out, so an exclusion constraint can guard it (see
 * drizzle/0001_booking_overlap_guard.sql).
 */
const daterange = customType<{ data: string; driverData: string }>({
  dataType() {
    return "daterange";
  },
});

const money = (name: string) => numeric(name, { precision: 10, scale: 2 });

export const bookingStatus = pgEnum("booking_status", ["confirmed", "cancelled"]);

export const hotels = pgTable(
  "hotels",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    city: text("city").notNull(),
    districtAr: text("district_ar").notNull(),
    districtEn: text("district_en").notNull(),
    stars: integer("stars").notNull(),
    rating: numeric("rating", { precision: 3, scale: 1 }).notNull(),
    reviewsCount: integer("reviews_count").notNull().default(0),
    priceFromSar: integer("price_from_sar").notNull(),
    descriptionAr: text("description_ar").notNull(),
    descriptionEn: text("description_en").notNull(),
    amenities: text("amenities").array().notNull().default(sql`'{}'::text[]`),
    images: text("images").array().notNull().default(sql`'{}'::text[]`),
    featured: boolean("featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("hotels_city_idx").on(table.city),
    check("hotels_stars_check", sql`${table.stars} between 1 and 5`),
  ],
);

export const rooms = pgTable(
  "rooms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    hotelId: uuid("hotel_id")
      .notNull()
      .references(() => hotels.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    nameAr: text("name_ar").notNull(),
    nameEn: text("name_en").notNull(),
    capacity: integer("capacity").notNull(),
    bedType: text("bed_type").notNull(),
    sizeSqm: integer("size_sqm"),
    amenities: text("amenities").array().notNull().default(sql`'{}'::text[]`),
    images: text("images").array().notNull().default(sql`'{}'::text[]`),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("rooms_hotel_idx").on(table.hotelId),
    check("rooms_capacity_check", sql`${table.capacity} > 0`),
    // A room row is one bookable unit, so a slug is unique inside its hotel.
    uniqueIndex("rooms_hotel_slug_key").on(table.hotelId, table.slug),
  ],
);

export const ratePlans = pgTable(
  "rate_plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    nameAr: text("name_ar").notNull(),
    nameEn: text("name_en").notNull(),
    pricePerNightSar: money("price_per_night_sar").notNull(),
    minNights: integer("min_nights").notNull().default(1),
    refundable: boolean("refundable").notNull().default(true),
    breakfastIncluded: boolean("breakfast_included").notNull().default(false),
    cancellationPolicy: text("cancellation_policy"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("rate_plans_room_idx").on(table.roomId),
    check("rate_plans_price_check", sql`${table.pricePerNightSar} > 0`),
    uniqueIndex("rate_plans_room_code_key").on(table.roomId, table.code),
  ],
);

/**
 * Guest profile. Credentials live in Supabase Auth (auth.users); this table only
 * mirrors the profile fields the API needs, keyed by the auth user id.
 */
export const guests = pgTable(
  "guests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    fullName: text("full_name").notNull(),
    phone: text("phone"),
    /**
     * App-level role: "guest" can book, "staff" can use /api/admin. Kept here
     * rather than in a JWT claim so access is revoked by one UPDATE, not by
     * waiting for a token to expire.
     */
    role: text("role").notNull().default("guest"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("guests_email_idx").on(table.email),
    index("guests_role_idx").on(table.role),
    check("guests_role_check", sql`${table.role} in ('guest', 'staff')`),
  ],
);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reference: text("reference").notNull().unique(),
    guestId: uuid("guest_id")
      .notNull()
      .references(() => guests.id, { onDelete: "restrict" }),
    hotelId: uuid("hotel_id")
      .notNull()
      .references(() => hotels.id, { onDelete: "restrict" }),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "restrict" }),
    ratePlanId: uuid("rate_plan_id")
      .notNull()
      .references(() => ratePlans.id, { onDelete: "restrict" }),
    checkIn: date("check_in").notNull(),
    checkOut: date("check_out").notNull(),
    /** Half-open [check_in, check_out) range; generated, never inserted by hand. */
    stay: daterange("stay").generatedAlwaysAs(
      sql`daterange(check_in, check_out, '[)')`,
    ),
    nights: integer("nights").notNull(),
    guestsCount: integer("guests_count").notNull().default(1),
    currency: text("currency").notNull().default("SAR"),
    pricePerNightSar: money("price_per_night_sar").notNull(),
    subtotalSar: money("subtotal_sar").notNull(),
    vatSar: money("vat_sar").notNull(),
    totalSar: money("total_sar").notNull(),
    status: bookingStatus("status").notNull().default("confirmed"),
    specialRequests: text("special_requests"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  },
  (table) => [
    index("bookings_guest_idx").on(table.guestId),
    index("bookings_room_idx").on(table.roomId),
    index("bookings_hotel_idx").on(table.hotelId),
    check("bookings_dates_check", sql`${table.checkOut} > ${table.checkIn}`),
    check("bookings_nights_check", sql`${table.nights} > 0`),
  ],
);

export type HotelRow = typeof hotels.$inferSelect;
export type RoomRow = typeof rooms.$inferSelect;
export type RatePlanRow = typeof ratePlans.$inferSelect;
export type GuestRow = typeof guests.$inferSelect;
export type BookingRow = typeof bookings.$inferSelect;
