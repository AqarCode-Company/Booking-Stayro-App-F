import { cn } from "@/lib/utils";
import type { GuestRole } from "@/lib/types";

export function RoleChip({ role, className }: { role: GuestRole; className?: string }) {
  if (role !== "staff") {
    return <span className={cn("text-xs text-muted-foreground", className)}>ضيف</span>;
  }
  return (
    <span className={cn("rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary", className)}>
      فريق العمل
    </span>
  );
}
