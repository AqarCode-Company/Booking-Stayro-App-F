import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function Guests() {
  const [search, setSearch] = useState("");
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "guests", search],
    queryFn: () => api.guests({ q: search || undefined, limit: 50 }),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">الضيوف</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {data ? `${data.meta.total} حساب` : "جارٍ التحميل..."}
          </p>
        </div>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="الاسم أو البريد"
          className="w-56 rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-border text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">الضيف</th>
              <th className="px-4 py-3 font-medium">الهاتف</th>
              <th className="px-4 py-3 font-medium">الحجوزات</th>
              <th className="px-4 py-3 font-medium">الصلاحية</th>
              <th className="px-4 py-3 font-medium">تاريخ التسجيل</th>
            </tr>
          </thead>
          <tbody>
            {isPending ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  جارٍ التحميل...
                </td>
              </tr>
            ) : data && data.data.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  لا يوجد ضيوف بعد.
                </td>
              </tr>
            ) : (
              data?.data.map((guest) => (
                <tr key={guest.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <p className="font-medium">{guest.fullName}</p>
                    <p className="text-xs text-muted-foreground">{guest.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs" dir="ltr">
                    {guest.phone ?? "—"}
                  </td>
                  <td className="px-4 py-3">{guest.bookingsCount}</td>
                  <td className="px-4 py-3 text-xs">
                    {guest.role === "staff" ? (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-primary">فريق العمل</span>
                    ) : (
                      <span className="text-muted-foreground">ضيف</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {new Date(guest.createdAt).toLocaleDateString("ar-EG")}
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
