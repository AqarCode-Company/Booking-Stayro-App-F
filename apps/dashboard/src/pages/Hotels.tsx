import { useQuery } from "@tanstack/react-query";
import { Building2, Star } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { Skeleton } from "@/components/common/Skeleton";
import { api } from "@/lib/api";

export default function Hotels() {
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "hotels"],
    queryFn: () => api.hotels({ limit: 50 }),
  });

  const description = data
    ? `${data.meta.total} فندق · ${data.data.reduce((sum, hotel) => sum + hotel.ratePlansCount, 0)} خطة سعر`
    : "جارٍ التحميل...";

  return (
    <div className="space-y-6">
      <PageHeader title="الفنادق والغرف" description={description} />

      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}

      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-40 border border-border" />
          ))}
        </div>
      ) : data && data.data.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card">
          <EmptyState message="لا توجد فنادق في الكتالوج." icon={Building2} />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.data.map((hotel) => (
            <div key={hotel.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold">{hotel.name}</p>
                  <p className="text-xs text-muted-foreground">{hotel.city}</p>
                </div>
                {hotel.featured ? (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">مميز</span>
                ) : null}
              </div>

              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                {Array.from({ length: hotel.stars }).map((_, index) => (
                  <Star key={index} className="size-3 fill-primary text-primary" />
                ))}
                <span className="ms-1 truncate font-mono">{hotel.slug}</span>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-secondary py-2">
                  <dt className="text-muted-foreground">غرف</dt>
                  <dd className="mt-0.5 font-bold">{hotel.roomsCount}</dd>
                </div>
                <div className="rounded-lg bg-secondary py-2">
                  <dt className="text-muted-foreground">خطط سعر</dt>
                  <dd className="mt-0.5 font-bold">{hotel.ratePlansCount}</dd>
                </div>
                <div className="rounded-lg bg-secondary py-2">
                  <dt className="text-muted-foreground">حجوزات</dt>
                  <dd className="mt-0.5 font-bold">{hotel.bookingsCount}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
