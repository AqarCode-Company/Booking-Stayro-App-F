import { useQuery } from "@tanstack/react-query";
import { BedDouble, Building2, CalendarCheck, Users } from "lucide-react";
import { api } from "@/lib/api";

function sar(value: number): string {
  return `${value.toLocaleString("ar-SA", { maximumFractionDigits: 0 })} ر.س`;
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Building2;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="size-4 text-primary" />
      </div>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export default function Overview() {
  const { data, isPending, error } = useQuery({ queryKey: ["admin", "overview"], queryFn: api.overview });

  if (isPending) return <p className="text-sm text-muted-foreground">جارٍ التحميل...</p>;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;

  const overview = data.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">نظرة عامة</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          محدّث {new Date(overview.generatedAt).toLocaleString("ar-EG")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="الفنادق" value={String(overview.hotels)} icon={Building2} hint={`${overview.rooms} غرفة`} />
        <Stat label="خطط الأسعار" value={String(overview.ratePlans)} icon={BedDouble} />
        <Stat label="الضيوف" value={String(overview.guests)} icon={Users} />
        <Stat
          label="الحجوزات"
          value={String(overview.bookings.total)}
          icon={CalendarCheck}
          hint={`${overview.bookings.upcoming} قادمة · ${overview.bookings.cancelled} ملغاة`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">إجمالي الإيرادات المؤكدة</p>
          <p className="mt-3 text-2xl font-bold">{sar(overview.revenue.confirmedTotalSar)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">إيرادات الثلاثين يومًا القادمة</p>
          <p className="mt-3 text-2xl font-bold">{sar(overview.revenue.next30DaysSar)}</p>
        </div>
      </div>
    </div>
  );
}
