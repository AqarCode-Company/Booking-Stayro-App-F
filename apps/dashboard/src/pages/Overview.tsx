import { useQuery } from "@tanstack/react-query";
import { BedDouble, Building2, CalendarCheck, Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { Skeleton } from "@/components/common/Skeleton";
import { api } from "@/lib/api";

function sar(value: number): string {
  return `${value.toLocaleString("ar-SA", { maximumFractionDigits: 0 })} ر.س`;
}

export default function Overview() {
  const { data, isPending, error } = useQuery({ queryKey: ["admin", "overview"], queryFn: api.overview });

  if (error) return <p className="text-sm text-destructive">{error.message}</p>;

  if (isPending) {
    return (
      <div className="space-y-6">
        <PageHeader title="نظرة عامة" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 border border-border" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-24 border border-border" />
          <Skeleton className="h-24 border border-border" />
        </div>
      </div>
    );
  }

  const overview = data.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="نظرة عامة"
        description={`محدّث ${new Date(overview.generatedAt).toLocaleString("ar-EG")}`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="الفنادق" value={String(overview.hotels)} icon={Building2} hint={`${overview.rooms} غرفة`} />
        <StatCard label="خطط الأسعار" value={String(overview.ratePlans)} icon={BedDouble} />
        <StatCard label="الضيوف" value={String(overview.guests)} icon={Users} />
        <StatCard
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
