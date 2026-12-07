/**
 * Seeds the Stayro catalog from the demo data the guest site ships with
 * (apps/web/src/data/hotels.ts), so pointing the site at the API does not change
 * what a visitor sees.
 *
 * Idempotent: hotels, rooms and rate plans are upserted on their natural keys,
 * so running it twice is safe and existing bookings are untouched.
 *
 *   pnpm --filter @stayro/api db:seed
 */
import { pathToFileURL } from "node:url";
import type { AmenityKey } from "@stayro/shared";
import { closeDatabase, getDb } from "../config/database.js";
import { logger } from "../config/logger.js";
import { hotels, ratePlans, rooms } from "./schema.js";

interface SeedHotel {
  slug: string;
  name: string;
  city: string;
  districtAr: string;
  districtEn: string;
  stars: number;
  rating: string;
  reviewsCount: number;
  priceFromSar: number;
  amenities: AmenityKey[];
  images: string[];
  descriptionAr: string;
  descriptionEn: string;
  featured: boolean;
}

export const CATALOG: SeedHotel[] = [
  {
    slug: "raffles-makkah-palace",
    name: "Raffles Makkah Palace",
    city: "makkah",
    districtAr: "أبراج البيت، أمام المسجد الحرام",
    districtEn: "Abraj Al Bait, facing the Holy Mosque",
    stars: 5,
    rating: "9.4",
    reviewsCount: 2387,
    priceFromSar: 3280,
    amenities: ["wifi", "restaurant", "breakfast", "shuttle", "spa", "gym"],
    images: ["/images/hotels/room-suite.webp", "/images/hotels/fairmont-makkah.webp", "/images/hotels/room-executive.webp"],
    descriptionAr: "إقامة فاخرة على بُعد خطوات من الحرم المكي — إطلالات على الكعبة وخدمة تليق بضيوف الرحمن.",
    descriptionEn: "Luxury stay steps from the Holy Mosque — Kaaba views and service worthy of the guests of Allah.",
    featured: true,
  },
  {
    slug: "oberoi-madina",
    name: "The Oberoi Madina",
    city: "madinah",
    districtAr: "مركز المدينة المنورة",
    districtEn: "Central Madinah, near the Prophet's Mosque",
    stars: 5,
    rating: "9.6",
    reviewsCount: 1754,
    priceFromSar: 2850,
    amenities: ["wifi", "restaurant", "breakfast", "shuttle", "kids"],
    images: ["/images/hotels/oberoi-madinah.webp", "/images/hotels/room-executive.webp", "/images/hotels/room-deluxe.webp"],
    descriptionAr: "هدوء وروحانية على بُعد دقائق من المسجد النبوي — أرقى فنادق المدينة المنورة.",
    descriptionEn: "Serenity and spirituality minutes from the Prophet's Mosque — Madinah's finest address.",
    featured: true,
  },
  {
    slug: "four-seasons-riyadh-kingdom-centre",
    name: "Four Seasons Hotel Riyadh at Kingdom Centre",
    city: "riyadh",
    districtAr: "مركز المملكة، حي العليا",
    districtEn: "Kingdom Centre, Al Olaya",
    stars: 5,
    rating: "9.5",
    reviewsCount: 3120,
    priceFromSar: 2450,
    amenities: ["wifi", "pool", "spa", "gym", "restaurant", "parking", "breakfast", "kids"],
    images: ["/images/hotels/four-seasons.webp", "/images/hotels/room-suite.webp", "/images/hotels/room-executive.webp"],
    descriptionAr: "إطلالة أيقونية على أفق الرياض داخل مركز المملكة — فخامة لا تُضاهى.",
    descriptionEn: "Iconic views over the Riyadh skyline inside Kingdom Centre — unmatched luxury.",
    featured: true,
  },
  {
    slug: "ritz-carlton-riyadh",
    name: "The Ritz-Carlton Riyadh",
    city: "riyadh",
    districtAr: "حي الحمراء",
    districtEn: "Al Hamra District",
    stars: 5,
    rating: "9.2",
    reviewsCount: 2845,
    priceFromSar: 2120,
    amenities: ["wifi", "pool", "spa", "gym", "restaurant", "parking", "breakfast", "kids"],
    images: ["/images/hotels/ritz-riyadh.webp", "/images/hotels/room-suite.webp", "/images/hotels/room-executive.webp"],
    descriptionAr: "منتجع أخضر أنيق في قلب الحي الدبلوماسي — ملاذ هادئ وسط المدينة.",
    descriptionEn: "An elegant green resort in the diplomatic quarter — a calm oasis in the city.",
    featured: true,
  },
  {
    slug: "park-hyatt-jeddah",
    name: "Park Hyatt Jeddah – The Club",
    city: "jeddah",
    districtAr: "الواجهة البحرية، جدة",
    districtEn: "Jeddah Waterfront",
    stars: 5,
    rating: "9.1",
    reviewsCount: 1980,
    priceFromSar: 2380,
    amenities: ["wifi", "pool", "spa", "gym", "restaurant", "parking", "breakfast"],
    images: ["/images/hotels/park-hyatt-pool.webp", "/images/hotels/room-deluxe.webp", "/images/hotels/room-executive.webp"],
    descriptionAr: "بإطلالة مباشرة وخدمة راقية على البحر الأحمر — أهدأ وجهات جدة الساحلية.",
    descriptionEn: "A Red Sea jewel — Jeddah's most tranquil coastal retreat.",
    featured: true,
  },
  {
    slug: "fairmont-makkah",
    name: "Fairmont Makkah Clock Royal Tower",
    city: "makkah",
    districtAr: "أبراج البيت، أمام الحرم",
    districtEn: "Abraj Al Bait Towers",
    stars: 5,
    rating: "9",
    reviewsCount: 4210,
    priceFromSar: 2980,
    amenities: ["wifi", "restaurant", "breakfast", "shuttle", "gym"],
    images: ["/images/hotels/room-executive.webp", "/images/hotels/fairmont-makkah.webp", "/images/hotels/room-suite.webp"],
    descriptionAr: "داخل برج الساعة الأشهر في العالم — إطلالة على الحرم من غرفتك مباشرة.",
    descriptionEn: "Inside the world's most famous clock tower — Haram views from your window.",
    featured: true,
  },
  {
    slug: "mandarin-oriental-al-faisaliah",
    name: "Mandarin Oriental Al Faisaliah",
    city: "riyadh",
    districtAr: "برج الفيصلية، حي العليا",
    districtEn: "Al Faisaliah Tower, Al Olaya",
    stars: 5,
    rating: "8.9",
    reviewsCount: 1543,
    priceFromSar: 2650,
    amenities: ["wifi", "pool", "spa", "gym", "restaurant", "breakfast"],
    images: ["/images/hotels/room-suite.webp", "/images/hotels/room-executive.webp", "/images/hotels/ritz-riyadh.webp"],
    descriptionAr: "القمة الجديدة للفخامة فوق قمة برج الفيصلية التاريخي.",
    descriptionEn: "A new summit of luxury atop the historic Al Faisaliah tower.",
    featured: false,
  },
  {
    slug: "hilton-jeddah",
    name: "Jeddah Hilton Hotel",
    city: "jeddah",
    districtAr: "حي الحمراء، على الكورنيش",
    districtEn: "Al Hamra, on the Corniche",
    stars: 5,
    rating: "8.3",
    reviewsCount: 3410,
    priceFromSar: 980,
    amenities: ["wifi", "pool", "gym", "restaurant", "parking", "breakfast"],
    images: ["/images/hotels/room-deluxe.webp", "/images/hotels/park-hyatt-pool.webp", "/images/hotels/room-executive.webp"],
    descriptionAr: "أيقونة جدة على الكورنيش — اختيار العائلات والتجار منذ عقود.",
    descriptionEn: "The Corniche legend — Jeddah's choice for families and business for decades.",
    featured: false,
  },
  {
    slug: "conrad-makkah",
    name: "Conrad Makkah",
    city: "makkah",
    districtAr: "حي أجياد، قريب من الحرم",
    districtEn: "Ajyad District, near the Holy Mosque",
    stars: 4,
    rating: "8.6",
    reviewsCount: 2876,
    priceFromSar: 1650,
    amenities: ["wifi", "restaurant", "breakfast", "shuttle"],
    images: ["/images/hotels/room-deluxe.webp", "/images/hotels/room-executive.webp", "/images/hotels/fairmont-makkah.webp"],
    descriptionAr: "قريب من الحرم بأسعار مناسبة — قيمة ممتازة للمعتمر والحاج.",
    descriptionEn: "Close to the Haram at smart rates — excellent value for pilgrims.",
    featured: false,
  },
  {
    slug: "pullman-zamzam-madina",
    name: "Pullman Zamzam Madina",
    city: "madinah",
    districtAr: "وسط المدينة المنورة",
    districtEn: "Central Madinah",
    stars: 4,
    rating: "8.4",
    reviewsCount: 2321,
    priceFromSar: 920,
    amenities: ["wifi", "restaurant", "breakfast", "parking"],
    images: ["/images/hotels/room-suite.webp", "/images/hotels/oberoi-madinah.webp", "/images/hotels/room-deluxe.webp"],
    descriptionAr: "من أفضل قيمة مقابل السعر قرب المسجد النبوي — مثالي للعائلات.",
    descriptionEn: "Best value near the Prophet's Mosque — ideal for families.",
    featured: false,
  },
  {
    slug: "sheraton-dammam",
    name: "Sheraton Dammam Hotel & Convention Center",
    city: "dammam",
    districtAr: "حي الكورنيش، الدمام",
    districtEn: "Corniche District, Dammam",
    stars: 4,
    rating: "8.1",
    reviewsCount: 1688,
    priceFromSar: 760,
    amenities: ["wifi", "pool", "gym", "restaurant", "parking", "breakfast"],
    images: ["/images/hotels/room-suite.webp", "/images/hotels/villa-resort.webp", "/images/hotels/room-deluxe.webp"],
    descriptionAr: "القيمة الأولى لرجال الأعمال في المنطقة الشرقية — قرب الكورنيش وواجهة البحر.",
    descriptionEn: "The Eastern Province business first choice — near the Corniche and the seafront.",
    featured: false,
  },
  {
    slug: "golden-tulip-dammam",
    name: "Golden Tulip Dammam",
    city: "dammam",
    districtAr: "حي الشاطئ، الدمام",
    districtEn: "Beach District, Dammam",
    stars: 4,
    rating: "7.9",
    reviewsCount: 1245,
    priceFromSar: 690,
    amenities: ["wifi", "pool", "restaurant", "parking", "breakfast", "kids"],
    images: ["/images/hotels/villa-resort.webp", "/images/hotels/room-executive.webp", "/images/hotels/room-deluxe.webp"],
    descriptionAr: "إطلالة بحرية وعائلات سعيدة — منتجع شاطئي على كورنيش الدمام.",
    descriptionEn: "Seaside views and happy families — a beach resort on Dammam's cornice.",
    featured: false,
  },
];

interface RoomTemplate {
  slug: string;
  nameAr: string;
  nameEn: string;
  capacity: number;
  bedType: string;
  sizeSqm: number;
  priceFactor: number;
  amenities: AmenityKey[];
}

const ROOM_TEMPLATES: RoomTemplate[] = [
  {
    slug: "deluxe",
    nameAr: "غرفة ديلوكس",
    nameEn: "Deluxe Room",
    capacity: 2,
    bedType: "King bed",
    sizeSqm: 32,
    priceFactor: 1,
    amenities: ["wifi", "breakfast"],
  },
  {
    slug: "executive",
    nameAr: "غرفة تنفيذية",
    nameEn: "Executive Room",
    capacity: 3,
    bedType: "Twin beds",
    sizeSqm: 45,
    priceFactor: 1.35,
    amenities: ["wifi", "breakfast", "gym"],
  },
  {
    slug: "suite",
    nameAr: "جناح فاخر",
    nameEn: "Signature Suite",
    capacity: 4,
    bedType: "King bed + sofa bed",
    sizeSqm: 68,
    priceFactor: 1.8,
    amenities: ["wifi", "breakfast", "spa", "gym"],
  },
];

interface PlanTemplate {
  code: string;
  nameAr: string;
  nameEn: string;
  priceFactor: number;
  minNights: number;
  refundable: boolean;
  breakfastIncluded: boolean;
  cancellationPolicy: string;
}

const PLAN_TEMPLATES: PlanTemplate[] = [
  {
    code: "saver",
    nameAr: "سعر موفر",
    nameEn: "Saver Rate",
    priceFactor: 0.9,
    minNights: 2,
    refundable: false,
    breakfastIncluded: false,
    cancellationPolicy: "Non-refundable. The reservation cannot be cancelled or changed.",
  },
  {
    code: "flex",
    nameAr: "سعر مرن",
    nameEn: "Flexible Rate",
    priceFactor: 1,
    minNights: 1,
    refundable: true,
    breakfastIncluded: false,
    cancellationPolicy: "Free cancellation until 48 hours before check-in.",
  },
  {
    code: "breakfast",
    nameAr: "سعر مرن مع الإفطار",
    nameEn: "Flexible Rate with Breakfast",
    priceFactor: 1.15,
    minNights: 1,
    refundable: true,
    breakfastIncluded: true,
    cancellationPolicy: "Free cancellation until 48 hours before check-in. Breakfast included.",
  },
];

const nightlyPrice = (basePriceSar: number, roomFactor: number, planFactor: number): string =>
  (Math.round(basePriceSar * roomFactor * planFactor * 100) / 100).toFixed(2);

export async function seedCatalog(): Promise<{ hotels: number; rooms: number; ratePlans: number }> {
  const db = getDb();
  let roomCount = 0;
  let planCount = 0;

  for (const hotel of CATALOG) {
    const [hotelRow] = await db
      .insert(hotels)
      .values(hotel)
      .onConflictDoUpdate({
        target: hotels.slug,
        set: {
          name: hotel.name,
          city: hotel.city,
          districtAr: hotel.districtAr,
          districtEn: hotel.districtEn,
          stars: hotel.stars,
          rating: hotel.rating,
          reviewsCount: hotel.reviewsCount,
          priceFromSar: hotel.priceFromSar,
          descriptionAr: hotel.descriptionAr,
          descriptionEn: hotel.descriptionEn,
          amenities: hotel.amenities,
          images: hotel.images,
          featured: hotel.featured,
          updatedAt: new Date(),
        },
      })
      .returning({ id: hotels.id, slug: hotels.slug });

    if (!hotelRow) throw new Error(`Could not upsert hotel ${hotel.slug}`);

    for (const room of ROOM_TEMPLATES) {
      const [roomRow] = await db
        .insert(rooms)
        .values({
          hotelId: hotelRow.id,
          slug: room.slug,
          nameAr: room.nameAr,
          nameEn: room.nameEn,
          capacity: room.capacity,
          bedType: room.bedType,
          sizeSqm: room.sizeSqm,
          amenities: room.amenities,
          images: hotel.images,
        })
        .onConflictDoUpdate({
          target: [rooms.hotelId, rooms.slug],
          set: {
            nameAr: room.nameAr,
            nameEn: room.nameEn,
            capacity: room.capacity,
            bedType: room.bedType,
            sizeSqm: room.sizeSqm,
            amenities: room.amenities,
            images: hotel.images,
          },
        })
        .returning({ id: rooms.id });
      if (!roomRow) throw new Error(`Could not upsert room ${hotel.slug}/${room.slug}`);
      roomCount += 1;

      for (const plan of PLAN_TEMPLATES) {
        await db
          .insert(ratePlans)
          .values({
            roomId: roomRow.id,
            code: plan.code,
            nameAr: plan.nameAr,
            nameEn: plan.nameEn,
            pricePerNightSar: nightlyPrice(hotel.priceFromSar, room.priceFactor, plan.priceFactor),
            minNights: plan.minNights,
            refundable: plan.refundable,
            breakfastIncluded: plan.breakfastIncluded,
            cancellationPolicy: plan.cancellationPolicy,
          })
          .onConflictDoUpdate({
            target: [ratePlans.roomId, ratePlans.code],
            set: {
              nameAr: plan.nameAr,
              nameEn: plan.nameEn,
              pricePerNightSar: nightlyPrice(hotel.priceFromSar, room.priceFactor, plan.priceFactor),
              minNights: plan.minNights,
              refundable: plan.refundable,
              breakfastIncluded: plan.breakfastIncluded,
              cancellationPolicy: plan.cancellationPolicy,
            },
          });
        planCount += 1;
      }
    }
  }

  return { hotels: CATALOG.length, rooms: roomCount, ratePlans: planCount };
}

const isDirectRun = process.argv[1]
  ? import.meta.url === pathToFileURL(process.argv[1]).href
  : false;

if (isDirectRun) {
  seedCatalog()
    .then(async (summary) => {
      logger.info(summary, "Catalog seeded");
      await closeDatabase();
      process.exit(0);
    })
    .catch(async (error: unknown) => {
      logger.error({ err: error }, "Seeding failed");
      await closeDatabase();
      process.exit(1);
    });
}
