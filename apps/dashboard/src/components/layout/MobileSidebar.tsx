import * as DialogPrimitive from "@radix-ui/react-dialog";
import { SidebarContent } from "./SidebarContent";

interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  email: string;
  onSignOut: () => void;
}

/**
 * The sidebar as a drawer below md. Built on the dialog primitive, which brings
 * the backdrop, escape, focus handling and the scroll lock that stops the page
 * behind the drawer from moving. It slides in from the end edge, so it lands on
 * the right in this RTL interface, the same side as the md+ sidebar.
 */
export function MobileSidebar({ open, onOpenChange, email, onSignOut }: MobileSidebarProps) {
  const close = () => onOpenChange(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 md:hidden" />
        <DialogPrimitive.Content
          id="mobile-sidebar"
          aria-describedby={undefined}
          className="fixed inset-y-0 start-0 z-50 flex h-full w-72 max-w-[85vw] flex-col border-e border-border bg-card shadow-elevated duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:slide-in-from-right md:hidden"
        >
          <DialogPrimitive.Title className="sr-only">قائمة لوحة التحكم</DialogPrimitive.Title>
          <SidebarContent email={email} onSignOut={onSignOut} onNavigate={close} onClose={close} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
