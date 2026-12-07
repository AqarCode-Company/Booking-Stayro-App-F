import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck } from "lucide-react";
import { DataTable, type Column } from "@/components/common/DataTable";
import { FilterSelect } from "@/components/common/FilterSelect";
import { PageHeader } from "@/components/common/PageHeader";
import { SearchInput } from "@/components/common/SearchInput";
import { StatusChip } from "@/components/common/StatusChip";
import { BookingDrawer } from "@/components/booking/BookingDrawer";
import { api } from "@/lib/api";
import type { AdminBooking } from "@/lib/types";

const statusOptions = [
  { value: "all", label: "الكل" },
  { value: "confirmed", label: "مؤكد" },
  { value: "cancelled", label: "ملغى" },
];

function money(booking: AdminBooking): string {
  return `${booking.totalSar.toLocaleString("ar-SA")} ${booking.currency}`;
}

function stay(booking: AdminBooking): string {
  return `${booking.stay.checkIn} ← ${booking.stay.checkOut}`;
}

function guestsLine(booking: AdminBooking): string {
  return `${booking.stay.nights} ليالٍ · ${booking.guests} ضيوف`;
}

export default function Bookings() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [openReference, setOpenReference] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "bookings", status, search],
    queryFn: () =>
      api.bookings({
        status: status === "all" ? undefined : status,
        q: search || undefined,
        limit: 50,
      }),
  });

  const cancel = useMutation({
    mutationFn: (reference: string) => api.cancelBooking(reference),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  const cancelButton = (booking: AdminBooking, block: boolean) =>
    booking.status === "confirmed" ? (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          cancel.mutate(booking.reference);
        }}
        disabled={cancel.isPending}
        className={
          block
            ? "mt-3 w-full rounded-lg border border-border py-2 text-xs text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
            : "rounded-lg border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
        }
      >
        إلغاء
      </button>
    ) : null;

  const columns: Column<AdminBooking>[] = [
    { key: "reference", header: "الحجز", cell: (b) => <span className="font-mono text-xs">{b.reference}</span> },
    {
      key: "guest",
      header: "الضيف",
      cell: (b) => (
        <>
          <p className="font-medium">{b.guest.fullName}</p>
          <p className="text-xs text-muted-foreground">{b.guest.email}</p>
        </>
      ),
    },
    {
      key: "hotel",
      header: "الفندق / الغرفة",
      cell: (b) => (
        <>
          <p>{b.hotel.name}</p>
          <p className="text-xs text-muted-foreground">{b.room.name.ar}</p>
        </>
      ),
    },
    {
      key: "stay",
      header: "الإقامة",
      cell: (b) => (
        <div className="text-xs">
          <p>{stay(b)}</p>
          <p className="text-muted-foreground">{guestsLine(b)}</p>
        </div>
      ),
    },
    { key: "total", header: "الإجمالي", className: "whitespace-nowrap", cell: (b) => money(b) },
    { key: "status", header: "الحالة", cell: (b) => <StatusChip status={b.status} /> },
    {
      key: "actions",
      header: "",
      cell: (b) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setOpenReference(b.reference);
            }}
            className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary"
          >
            التفاصيل
          </button>
          {cancelButton(b, false)}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="الحجوزات"
        description={data ? `${data.meta.total} حجز` : "جارٍ التحميل..."}
        actions={
          <>
            <SearchInput value={search} onChange={setSearch} placeholder="رقم الحجز أو اسم الضيف" className="w-56" />
            <FilterSelect value={status} options={statusOptions} onChange={setStatus} />
          </>
        }
      />

      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}
      {cancel.error ? <p className="text-sm text-destructive">{cancel.error.message}</p> : null}

      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        rowKey={(booking) => booking.id}
        onRowClick={(booking) => setOpenReference(booking.reference)}
        loading={isPending}
        emptyMessage="لا توجد حجوزات مطابقة."
        card={(booking) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{booking.guest.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">{booking.guest.email}</p>
              </div>
              <StatusChip status={booking.status} className="shrink-0" />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div className="min-w-0">
                <dt className="text-muted-foreground">الحجز</dt>
                <dd className="truncate font-mono">{booking.reference}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-muted-foreground">الإجمالي</dt>
                <dd className="truncate">{money(booking)}</dd>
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
                  {stay(booking)} · {guestsLine(booking)}
                </dd>
              </div>
            </dl>

            {cancelButton(booking, true)}
          </>
        )}
      />

      <BookingDrawer reference={openReference} onOpenChange={(open) => (open ? undefined : setOpenReference(null))} />

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarCheck className="size-3.5" />
        الإلغاء نهائي من هذه الشاشة، ويظهر فورًا في قائمة الضيف.
      </p>
    </div>
  );
}
