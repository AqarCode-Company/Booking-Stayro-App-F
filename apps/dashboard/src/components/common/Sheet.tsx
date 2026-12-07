import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * The side panel every detail view and form opens in: full width on a phone,
 * a fixed column from sm up. Built on the dialog primitive so focus, escape and
 * the backdrop behave the same everywhere.
 */
export function Sheet({ open, onOpenChange, title, description, children, footer }: SheetProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="inset-y-0 end-0 left-auto top-0 h-full w-full max-w-md translate-x-0 translate-y-0 content-start gap-0 overflow-y-auto rounded-none border-s border-border p-5 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-lg">
        <DialogHeader className="text-start">
          <DialogTitle className="text-lg">{title}</DialogTitle>
          {description ? <DialogDescription>{description}</DialogDescription> : null}
        </DialogHeader>
        <div className="mt-4">{children}</div>
        {footer ? <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div> : null}
      </DialogContent>
    </Dialog>
  );
}
