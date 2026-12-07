import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { BookingStatus } from "@/lib/types";

const statuses: { value: "" | BookingStatus; label: string }[] = [
  { value: "", label: "الكل" },
  { value: "confirmed", label: "مؤكد" },
  { value: "cancelled", label: "ملغى" },
  { value: "completed", label: "مكتمل" },
];

const statusLabel: Record<BookingStatus, string> = {
  confirmed: "مؤكد",
  cancelled: "ملغى",
  completed: "مكتمل",
};

export default function Bookings() {
  const [status, setStatus] = useState<"" | BookingStatus>("");
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "bookings", status, search],
    queryFn: () => api.bookings({ status: status || undefined, q: search || undefined, limit: 50 }),
  });

  const cancel = useMutation({
    mutationFn: (reference: string) => api.cancelBooking(reference),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">الحجوزات</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data ? `${data.meta.total} حجز` : "جارٍ التحميل..."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="رقم الحجز أو اسم الضيف"
            className="w-56 rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "" | BookingStatus)}
            className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            {statuses.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}
      {cancel.error ? <p className="text-sm text-destructive">{cancel.error.message}</p> : null}

      {/* Phones get cards; the table is for md and up so nothing is squeezed. */}
      <div className="space-y-3 lg:hidden">
        {isPending ? (
          <p className="rounded-2xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            جارٍ التحميل...
          </p>
        ) : data && data.data.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
            لا توجد حجوزات مطابقة.
          </p>
        ) : (
          data?.data.map((booking) => (
            <div key={booking.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium">{booking.guest.fullName}</p>
                  <p className="truncate text-xs text-muted-foreground">{booking.guest.email}</p>
                </div>
                <span
                  className={
                    booking.status === "confirmed"
                      ? "shrink-0 rounded-full bg-success/10 px-2 py-0.5 text-xs text-success"
                      : booking.status === "cancelled"
                        ? "shrink-0 rounded-full bg-destructive/10 px-2 py-0.5 text-xs text-destructive"
                        : "shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                  }
                >
                  {statusLabel[booking.status]}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                <div className="min-w-0">
                  <dt className="text-muted-foreground">الحجز</dt>
                  <dd className="truncate font-mono">{booking.reference}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-muted-foreground">الإجمالي</dt>
                  <dd className="truncate">
                    {booking.totalSar.toLocaleString("ar-SA")} {booking.currency}
                  </dd>
                </div>
                <div className="col-span-2 min-w-0">
                  <dt className="text-muted-foreground">الفندق والغرفة</dt>
                  <dd className="truncate">
                    {booking.hotel.name} · {booking.room.name.ar}
                  </dd>
                </div>
                <div className="col-span-2 min-w-0">
                  <dt className="text-muted-foreground">الإقامة</dt>
                  <dd className="truncate">
                    {booking.stay.checkIn} ← {booking.stay.checkOut} · {booking.stay.nights} ليالٍ ·{" "}
                    {booking.guests} ضيوف
                  </dd>
                </div>
              </dl>

              {booking.status === "confirmed" ? (
                <button
                  type="button"
                  onClick={() => cancel.mutate(booking.reference)}
                  disabled={cancel.isPending}
                  className="mt-3 w-full rounded-lg border border-border py-2 text-xs text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
                >
                  إلغاء الحجز
                </button>
              ) : null}
            </div>
          ))
        )}
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card lg:block">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">الحجز</th>
              <th className="px-4 py-3 font-medium">الضيف</th>
              <th className="px-4 py-3 font-medium">الفندق / الغرفة</th>
              <th className="px-4 py-3 font-medium">الإقامة</th>
              <th className="px-4 py-3 font-medium">الإجمالي</th>
              <th className="px-4 py-3 font-medium">الحالة</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {isPending ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                  جارٍ التحميل...
                </td>
              </tr>
            ) : data && data.data.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">
                  لا توجد حجوزات مطابقة.
                </td>
              </tr>
            ) : (
              data?.data.map((booking) => (
                <tr key={booking.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3 font-mono text-xs">{booking.reference}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{booking.guest.fullName}</p>
                    <p className="text-xs text-muted-foreground">{booking.guest.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{booking.hotel.name}</p>
                    <p className="text-xs text-muted-foreground">{booking.room.name.ar}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p>
                      {booking.stay.checkIn} ← {booking.stay.checkOut}
                    </p>
                    <p className="text-muted-foreground">
                      {booking.stay.nights} ليالٍ · {booking.guests} ضيوف
                    </p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {booking.totalSar.toLocaleString("ar-SA")} {booking.currency}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        booking.status === "confirmed"
                          ? "rounded-full bg-success/10 px-2 py-0.5 text-xs text-success"
                          : booking.status === "cancelled"
                            ? "rounded-full bg-destructive/10 px-2 py-0.5 text-xs text-destructive"
                            : "rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                      }
                    >
                      {statusLabel[booking.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {booking.status === "confirmed" ? (
                      <button
                        type="button"
                        onClick={() => cancel.mutate(booking.reference)}
                        disabled={cancel.isPending}
                        className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
                      >
                        إلغاء
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
