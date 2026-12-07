import { useState, type FormEvent } from "react";
import { Field } from "@/components/common/Field";
import { FormActions } from "@/components/common/FormActions";
import { Input } from "@/components/ui/input";
import type { RoomInput } from "@/lib/api";
import type { Room } from "@/lib/types";

interface RoomFormProps {
  initial?: Room;
  pending: boolean;
  error?: string;
  onSubmit: (input: RoomInput) => void;
  onCancel: () => void;
}

function list(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function RoomForm({ initial, pending, error, onSubmit, onCancel }: RoomFormProps) {
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [nameAr, setNameAr] = useState(initial?.name.ar ?? "");
  const [nameEn, setNameEn] = useState(initial?.name.en ?? "");
  const [capacity, setCapacity] = useState(String(initial?.capacity ?? 2));
  const [bedType, setBedType] = useState(initial?.bedType ?? "");
  const [sizeSqm, setSizeSqm] = useState(initial?.sizeSqm ? String(initial.sizeSqm) : "");
  const [amenities, setAmenities] = useState((initial?.amenities ?? []).join(", "));
  const [touched, setTouched] = useState(false);

  const missing = !slug.trim() || !nameAr.trim() || !bedType.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (missing) return;
    onSubmit({
      slug: slug.trim(),
      name: { ar: nameAr.trim(), en: nameEn.trim() || nameAr.trim() },
      capacity: Number(capacity),
      bedType: bedType.trim(),
      sizeSqm: sizeSqm.trim() ? Number(sizeSqm) : null,
      amenities: list(amenities),
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="المعرّف (slug)" htmlFor="room-slug" error={touched && !slug.trim() ? "مطلوب" : undefined}>
          <Input id="room-slug" value={slug} onChange={(event) => setSlug(event.target.value)} dir="ltr" />
        </Field>
        <Field label="نوع السرير" htmlFor="room-bed" error={touched && !bedType.trim() ? "مطلوب" : undefined}>
          <Input id="room-bed" value={bedType} onChange={(event) => setBedType(event.target.value)} placeholder="King" dir="ltr" />
        </Field>
        <Field label="الاسم (عربي)" htmlFor="room-name-ar" error={touched && !nameAr.trim() ? "مطلوب" : undefined}>
          <Input id="room-name-ar" value={nameAr} onChange={(event) => setNameAr(event.target.value)} />
        </Field>
        <Field label="الاسم (إنجليزي)" htmlFor="room-name-en">
          <Input id="room-name-en" value={nameEn} onChange={(event) => setNameEn(event.target.value)} dir="ltr" />
        </Field>
        <Field label="السعة" htmlFor="room-capacity">
          <Input id="room-capacity" type="number" min={1} max={20} value={capacity} onChange={(event) => setCapacity(event.target.value)} dir="ltr" />
        </Field>
        <Field label="المساحة (م²)" htmlFor="room-size">
          <Input id="room-size" type="number" min={1} value={sizeSqm} onChange={(event) => setSizeSqm(event.target.value)} dir="ltr" />
        </Field>
      </div>

      <Field label="المرافق" htmlFor="room-amenities" hint="مفصولة بفاصلة">
        <Input id="room-amenities" value={amenities} onChange={(event) => setAmenities(event.target.value)} dir="ltr" />
      </Field>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <FormActions pending={pending} submitLabel={initial ? "حفظ الغرفة" : "إضافة الغرفة"} onCancel={onCancel} />
    </form>
  );
}
