import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { MobileSidebar } from "./MobileSidebar";
import { SidebarContent } from "./SidebarContent";

export function AppLayout({ children }: { children: ReactNode }) {
  const { session, signOut } = useAuth();
  const email = session?.user.email ?? "";
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Following a link from the drawer closes it, so the new screen is visible.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Widening past md reveals the fixed sidebar; leaving the drawer open would
  // keep the page scroll-locked behind an invisible panel.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  const signOutNow = () => void signOut();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-l border-border bg-card md:flex">
        <SidebarContent email={email} onSignOut={signOutNow} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-1 border-b border-border bg-card/95 px-2 py-2 backdrop-blur md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="فتح القائمة"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="mobile-sidebar"
            className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Menu className="size-5" />
          </button>
          <p className="min-w-0 flex-1 truncate px-1 font-bold">ستيرو | لوحة التحكم</p>
          <button
            type="button"
            onClick={signOutNow}
            className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            خروج
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <MobileSidebar open={menuOpen} onOpenChange={setMenuOpen} email={email} onSignOut={signOutNow} />
    </div>
  );
}
