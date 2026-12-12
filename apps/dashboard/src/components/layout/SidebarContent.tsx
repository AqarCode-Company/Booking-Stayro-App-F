import { NavLink } from "react-router-dom";
import { Building2, CalendarCheck, LayoutDashboard, LogOut, Settings, Users, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const navigation = [
  { to: "/", label: "نظرة عامة", icon: LayoutDashboard, end: true },
  { to: "/bookings", label: "الحجوزات", icon: CalendarCheck, end: false },
  { to: "/hotels", label: "الفنادق والغرف", icon: Building2, end: false },
  { to: "/guests", label: "الضيوف", icon: Users, end: false },
  { to: "/settings", label: "الإعدادات", icon: Settings, end: false },
];

interface SidebarContentProps {
  email: string;
  onSignOut: () => void;
  /** Runs after a nav link is followed, so the mobile drawer closes on navigation. */
  onNavigate?: () => void;
  /** Provided by the mobile drawer only; renders the close button in the brand row. */
  onClose?: () => void;
}

/**
 * The sidebar body, shared by the fixed column on md+ and the mobile drawer, so
 * the brand, the links and the active state cannot drift apart between them.
 */
export function SidebarContent({ email, onSignOut, onNavigate, onClose }: SidebarContentProps) {
  return (
    <>
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
          س
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-bold">ستيرو</p>
          <p className="truncate text-xs text-muted-foreground">لوحة التحكم</p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القائمة"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        ) : null}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-3">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )
            }
          >
            <Icon className="size-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <p className="truncate px-3 pb-2 text-xs text-muted-foreground">{email}</p>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onSignOut();
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="size-4 shrink-0" />
          <span className="truncate">تسجيل الخروج</span>
        </button>
      </div>
    </>
  );
}
