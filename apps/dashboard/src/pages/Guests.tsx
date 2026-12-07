import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DataTable, type Column } from "@/components/common/DataTable";
import { PageHeader } from "@/components/common/PageHeader";
import { RoleChip } from "@/components/common/RoleChip";
import { SearchInput } from "@/components/common/SearchInput";
import { api } from "@/lib/api";
import type { AdminGuest } from "@/lib/types";

function joined(guest: AdminGuest): string {
  return new Date(guest.createdAt).toLocaleDateString("ar-EG");
}

export default function Guests() {
  const [search, setSearch] = useState("");
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "guests", search],
    queryFn: () => api.guests({ q: search || undefined, limit: 50 }),
  });

  const columns: Column<AdminGuest>[] = [
    {
      key: "guest",
      header: "الضيف",
      cell: (guest) => (
        <>
          <p className="font-medium">{guest.fullName}</p>
          <p className="text-xs text-muted-foreground">{guest.email}</p>
        </>
      ),
    },
    { key: "phone", header: "الهاتف", className: "text-xs", cell: (guest) => <span dir="ltr">{guest.phone ?? "—"}</span> },
    { key: "bookings", header: "الحجوزات", cell: (guest) => guest.bookingsCount },
    { key: "role", header: "الصلاحية", cell: (guest) => <RoleChip role={guest.role} /> },
    { key: "joined", header: "تاريخ التسجيل", className: "text-xs text-muted-foreground", cell: (guest) => joined(guest) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="الضيوف"
        description={data ? `${data.meta.total} حساب` : "جارٍ التحميل..."}
        actions={<SearchInput value={search} onChange={setSearch} placeholder="الاسم أو البريد" className="w-56" />}
      />

      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}

      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        rowKey={(guest) => guest.id}
        loading={isPending}
        emptyMessage="لا يوجد ضيوف بعد."
        card={(guest) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{guest.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">{guest.email}</p>
              </div>
              <RoleChip role={guest.role} className="shrink-0" />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div className="min-w-0">
                <dt className="text-muted-foreground">الهاتف</dt>
                <dd className="truncate" dir="ltr">
                  {guest.phone ?? "—"}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-muted-foreground">الحجوزات</dt>
                <dd>{guest.bookingsCount}</dd>
              </div>
              <div className="col-span-2 min-w-0">
                <dt className="text-muted-foreground">تاريخ التسجيل</dt>
                <dd className="truncate">{joined(guest)}</dd>
              </div>
            </dl>
          </>
        )}
      />
    </div>
  );
}
