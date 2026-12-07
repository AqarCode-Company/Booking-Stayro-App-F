import { useState, type FormEvent } from "react";
import { Field } from "@/components/common/Field";
import { FormActions } from "@/components/common/FormActions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { HotelInput } from "@/lib/api";
import type { HotelDetail } from "@/lib/types";

interface HotelFormProps {
  initial?: HotelDetail;
  pending: boolean;
  error?: string;
  onSubmit: (input: HotelInput) => void;
  onCancel: () => void;
}

/** Splits what staff type into the array the API wants. */
function list(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function HotelForm({ initial, pending, error, onSubmit, onCancel }: HotelFormProps) {
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [stars, setStars] = useState(String(initial?.stars ?? 3));
  const [priceFromSar, setPriceFromSar] = useState(String(initial?.priceFromSar ?? ""));
  const [districtAr, setDistrictAr] = useState(initial?.district.ar ?? "");
  const [districtEn, setDistrictEn] = useState(initial?.district.en ?? "");
  const [descriptionAr, setDescriptionAr] = useState(initial?.description.ar ?? "");
  const [descriptionEn, setDescriptionEn] = useState(initial?.description.en ?? "");
  const [amenities, setAmenities] = useState((initial?.amenities ?? []).join(", "));
  const [images, setImages] = useState((initial?.images ?? []).join("\n"));
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [touched, setTouched] = useState(false);

  // The API requires a description and a district in both languages, so the form
  // asks for them here instead of letting the save fail with a 400.
  const missing =
    !slug.trim() ||
    !name.trim() ||
    !city.trim() ||
    !priceFromSar.trim() ||
    !districtAr.trim() ||
    !districtEn.trim() ||
    !descriptionAr.trim() ||
    !descriptionEn.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (missing) return;
    onSubmit({
      slug: slug.trim(),
      name: name.trim(),
      city: city.trim(),
      district: { ar: districtAr.trim(), en: districtEn.trim() },
      stars: Number(stars),
      priceFromSar: Number(priceFromSar),
      description: { ar: descriptionAr.trim(), en: descriptionEn.trim() },
      amenities: list(amenities),
      images: list(images),
      featured,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="المعرّف (slug)" htmlFor="hotel-slug" error={touched && !slug.trim() ? "مطلوب" : undefined}>
          <Input id="hotel-slug" value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="riyadh-olaya" dir="ltr" />
        </Field>
        <Field label="الاسم" htmlFor="hotel-name" error={touched && !name.trim() ? "مطلوب" : undefined}>
          <Input id="hotel-name" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="المدينة" htmlFor="hotel-city" error={touched && !city.trim() ? "مطلوب" : undefined}>
          <Input id="hotel-city" value={city} onChange={(event) => setCity(event.target.value)} />
        </Field>
        <Field label="النجوم" htmlFor="hotel-stars">
          <Input id="hotel-stars" type="number" min={1} max={5} value={stars} onChange={(event) => setStars(event.target.value)} dir="ltr" />
        </Field>
        <Field label="الحي (عربي)" htmlFor="hotel-district-ar" error={touched && !districtAr.trim() ? "مطلوب" : undefined}>
          <Input id="hotel-district-ar" value={districtAr} onChange={(event) => setDistrictAr(event.target.value)} />
        </Field>
        <Field label="الحي (إنجليزي)" htmlFor="hotel-district-en" error={touched && !districtEn.trim() ? "مطلوب" : undefined}>
          <Input id="hotel-district-en" value={districtEn} onChange={(event) => setDistrictEn(event.target.value)} dir="ltr" />
        </Field>
        <Field
          label="السعر من (ريال)"
          htmlFor="hotel-price"
          error={touched && !priceFromSar.trim() ? "مطلوب" : undefined}
        >
          <Input id="hotel-price" type="number" min={1} value={priceFromSar} onChange={(event) => setPriceFromSar(event.target.value)} dir="ltr" />
        </Field>
      </div>

      <Field label="الوصف (عربي)" htmlFor="hotel-description-ar" error={touched && !descriptionAr.trim() ? "مطلوب" : undefined}>
        <Textarea id="hotel-description-ar" rows={2} value={descriptionAr} onChange={(event) => setDescriptionAr(event.target.value)} />
      </Field>
      <Field label="الوصف (إنجليزي)" htmlFor="hotel-description-en" error={touched && !descriptionEn.trim() ? "مطلوب" : undefined}>
        <Textarea id="hotel-description-en" rows={2} value={descriptionEn} onChange={(event) => setDescriptionEn(event.target.value)} dir="ltr" />
      </Field>

      <Field label="المرافق" htmlFor="hotel-amenities" hint="مفصولة بفاصلة، مثل wifi, parking">
        <Input id="hotel-amenities" value={amenities} onChange={(event) => setAmenities(event.target.value)} dir="ltr" />
      </Field>
      <Field label="الصور" htmlFor="hotel-images" hint="رابط في كل سطر">
        <Textarea id="hotel-images" rows={2} value={images} onChange={(event) => setImages(event.target.value)} dir="ltr" />
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} className="size-4 accent-[#FF5B2E]" />
        فندق مميز
      </label>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <FormActions pending={pending} submitLabel={initial ? "حفظ التعديلات" : "إنشاء الفندق"} onCancel={onCancel} />
    </form>
  );
}
