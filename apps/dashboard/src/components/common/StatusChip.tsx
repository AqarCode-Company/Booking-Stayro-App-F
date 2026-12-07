import { cn } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";

const labels: Record<BookingStatus, string> = {
  confirmed: "مؤكد",
  cancelled: "ملغى",
};

const tones: Record<BookingStatus, string> = {
  confirmed: "bg-success/10 text-success",
  cancelled: "bg-destructive/10 text-destructive",
};

export function StatusChip({ status, className }: { status: BookingStatus; className?: string }) {
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs", tones[status], className)}>
      {labels[status]}
    </span>
  );
}
