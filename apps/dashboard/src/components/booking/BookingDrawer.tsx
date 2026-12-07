import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Sheet } from "@/components/common/Sheet";
import { Skeleton } from "@/components/common/Skeleton";
import { StatusChip } from "@/components/common/StatusChip";
import { api } from "@/lib/api";

interface BookingDrawerProps {
  reference: string | null;
  onOpenChange: (open: boolean) => void;
}

function Row({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 py-2 text-sm last:border-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-end" dir={ltr ? "ltr" : undefined}>
        {value}
      </dd>
    </div>
  );
}

/** Everything the API knows about one booking, opened from the bookings list. */
export function BookingDrawer({ reference, onOpenChange }: BookingDrawerProps) {
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "booking", reference],
    queryFn: () => api.booking(reference ?? ""),
    enabled: Boolean(reference),
  });

  const cancel = useMutation({
    mutationFn: (ref: string) => api.cancelBooking(ref),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  const booking = data?.data;

  return (
    <Sheet
      open={Boolean(reference)}
      onOpenChange={(open) => (open ? undefined : onOpenChange(false))}
      title={booking ? `حجز ${booking.reference}` : "الحجز"}
      description={booking ? `${booking.hotel.name} · ${booking.room.name.ar}` : undefined}
    >
      {isPending ? <Skeleton className="h-48" /> : null}
      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}

      {booking ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">{booking.guest.fullName}</p>
            <StatusChip status={booking.status} />
          </div>

          <dl>
            <Row label="البريد" value={booking.guest.email} ltr />
            <Row label="الهاتف" value={booking.guest.phone ?? "غير مسجل"} ltr={Boolean(booking.guest.phone)} />
            <Row label="الفندق" value={`${booking.hotel.name} (${booking.hotel.city})`} />
            <Row label="الغرفة" value={`${booking.room.name.ar} · ${booking.ratePlan.name.ar}`} />
            <Row label="الوصول" value={booking.stay.checkIn} ltr />
            <Row label="المغادرة" value={booking.stay.checkOut} ltr />
            <Row label="الليالي" value={String(booking.stay.nights)} />
            <Row label="الضيوف" value={String(booking.guests)} />
            <Row label="سعر الليلة" value={`${booking.pricePerNightSar.toLocaleString("ar-SA")} ${booking.currency}`} />
            <Row label="المجموع قبل الضريبة" value={`${booking.subtotalSar.toLocaleString("ar-SA")} ${booking.currency}`} />
            <Row label="الضريبة" value={`${booking.vatSar.toLocaleString("ar-SA")} ${booking.currency}`} />
            <Row label="الإجمالي" value={`${booking.totalSar.toLocaleString("ar-SA")} ${booking.currency}`} />
            <Row label="أُنشئ" value={new Date(booking.createdAt).toLocaleString("ar-SA")} />
            {booking.cancelledAt ? <Row label="أُلغي" value={new Date(booking.cancelledAt).toLocaleString("ar-SA")} /> : null}
          </dl>

          {booking.specialRequests ? (
            <div className="rounded-xl bg-secondary p-3 text-sm">
              <p className="text-xs text-muted-foreground">طلبات خاصة</p>
              <p className="mt-1">{booking.specialRequests}</p>
            </div>
          ) : null}

          {cancel.error ? <p className="text-sm text-destructive">{cancel.error.message}</p> : null}

          {booking.status === "confirmed" ? (
            <button
              type="button"
              onClick={() => cancel.mutate(booking.reference)}
              disabled={cancel.isPending}
              className="w-full rounded-lg border border-border py-2 text-sm text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
            >
              {cancel.isPending ? "جارٍ الإلغاء..." : "إلغاء الحجز"}
            </button>
          ) : null}
        </div>
      ) : null}
    </Sheet>
  );
}
