import { useState, type FormEvent } from "react";
import { Field } from "@/components/common/Field";
import { FormActions } from "@/components/common/FormActions";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { RatePlanInput } from "@/lib/api";
import type { RatePlan } from "@/lib/types";

interface RatePlanFormProps {
  initial?: RatePlan;
  pending: boolean;
  error?: string;
  onSubmit: (input: RatePlanInput) => void;
  onCancel: () => void;
}

export function RatePlanForm({ initial, pending, error, onSubmit, onCancel }: RatePlanFormProps) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [nameAr, setNameAr] = useState(initial?.name.ar ?? "");
  const [nameEn, setNameEn] = useState(initial?.name.en ?? "");
  const [pricePerNightSar, setPricePerNightSar] = useState(String(initial?.pricePerNightSar ?? ""));
  const [minNights, setMinNights] = useState(String(initial?.minNights ?? 1));
  const [refundable, setRefundable] = useState(initial?.refundable ?? true);
  const [breakfastIncluded, setBreakfastIncluded] = useState(initial?.breakfastIncluded ?? false);
  const [cancellationPolicy, setCancellationPolicy] = useState(initial?.cancellationPolicy ?? "");
  const [touched, setTouched] = useState(false);

  const missing = !code.trim() || !nameAr.trim() || !pricePerNightSar.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (missing) return;
    onSubmit({
      code: code.trim(),
      name: { ar: nameAr.trim(), en: nameEn.trim() || nameAr.trim() },
      pricePerNightSar: Number(pricePerNightSar),
      minNights: Number(minNights || 1),
      refundable,
      breakfastIncluded,
      cancellationPolicy: cancellationPolicy.trim() ? cancellationPolicy.trim() : null,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="الكود" htmlFor="plan-code" error={touched && !code.trim() ? "مطلوب" : undefined}>
          <Input id="plan-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="flex" dir="ltr" />
        </Field>
        <Field
          label="السعر لليلة (ريال)"
          htmlFor="plan-price"
          error={touched && !pricePerNightSar.trim() ? "مطلوب" : undefined}
        >
          <Input id="plan-price" type="number" min={1} value={pricePerNightSar} onChange={(event) => setPricePerNightSar(event.target.value)} dir="ltr" />
        </Field>
        <Field label="الاسم (عربي)" htmlFor="plan-name-ar" error={touched && !nameAr.trim() ? "مطلوب" : undefined}>
          <Input id="plan-name-ar" value={nameAr} onChange={(event) => setNameAr(event.target.value)} />
        </Field>
        <Field label="الاسم (إنجليزي)" htmlFor="plan-name-en">
          <Input id="plan-name-en" value={nameEn} onChange={(event) => setNameEn(event.target.value)} dir="ltr" />
        </Field>
        <Field label="أقل عدد ليالٍ" htmlFor="plan-min-nights">
          <Input id="plan-min-nights" type="number" min={1} max={365} value={minNights} onChange={(event) => setMinNights(event.target.value)} dir="ltr" />
        </Field>
      </div>

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={refundable} onChange={(event) => setRefundable(event.target.checked)} className="size-4 accent-[#FF5B2E]" />
          قابل للاسترداد
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={breakfastIncluded}
            onChange={(event) => setBreakfastIncluded(event.target.checked)}
            className="size-4 accent-[#FF5B2E]"
          />
          شامل الإفطار
        </label>
      </div>

      <Field label="سياسة الإلغاء" htmlFor="plan-policy">
        <Textarea id="plan-policy" rows={2} value={cancellationPolicy} onChange={(event) => setCancellationPolicy(event.target.value)} />
      </Field>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <FormActions pending={pending} submitLabel={initial ? "حفظ الخطة" : "إضافة الخطة"} onCancel={onCancel} />
    </form>
  );
}
