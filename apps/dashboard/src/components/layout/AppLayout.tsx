import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { Building2, CalendarCheck, LayoutDashboard, LogOut, Settings, Users } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/bookings", label: "الحجوزات", icon: CalendarCheck, end: false },
  { to: "/hotels", label: "الفنادق والغرف", icon: Building2, end: false },
  { to: "/guests", label: "الضيوف", icon: Users, end: false },
  { to: "/settings", label: "الإعدادات", icon: Settings, end: false },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { session, signOut } = useAuth();
  const email = session?.user.email ?? "";

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-l border-border bg-card md:flex">
        <div className="flex items-center gap-2 px-6 py-6">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            س
          </span>
          <div className="leading-tight">
            <p className="font-bold">ستيرو</p>
            <p className="text-xs text-muted-foreground">لوحة التحكم</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <p className="truncate px-3 pb-2 text-xs text-muted-foreground">{email}</p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="size-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4 md:hidden">
          <p className="font-bold">ستيرو | لوحة التحكم</p>
          <button type="button" onClick={() => void signOut()} className="text-sm text-muted-foreground">
            خروج
          </button>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-border bg-card px-3 py-2 md:hidden">
          {nav.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm",
                  isActive ? "bg-primary/10 text-primary" : "text-muted-foreground",
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
