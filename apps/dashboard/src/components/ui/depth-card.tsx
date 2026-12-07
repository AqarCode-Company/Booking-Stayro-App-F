import * as React from "react";
import { cn } from "@/lib/utils";

export interface DepthCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: "default" | "elevated" | "flat";
  hover?: boolean;
  gradient?: boolean;
}

const DepthCard = React.forwardRef<HTMLDivElement, DepthCardProps>(
  ({ className, elevation = "default", hover = true, gradient = false, children, ...props }, ref) => {
    const elevationStyles = {
      default: "shadow-card",
      elevated: "shadow-elevated",
      flat: "shadow-none",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "bg-card rounded-2xl border border-border/50 transition-all duration-200",
          elevationStyles[elevation],
          hover && "hover:shadow-card-hover hover:border-primary/20",
          gradient && "bg-gradient-to-br from-card to-accent/5",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
DepthCard.displayName = "DepthCard";

const DepthCardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
DepthCardHeader.displayName = "DepthCardHeader";

const DepthCardTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight text-foreground", className)}
    {...props}
  />
));
DepthCardTitle.displayName = "DepthCardTitle";

const DepthCardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
DepthCardDescription.displayName = "DepthCardDescription";

const DepthCardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
DepthCardContent.displayName = "DepthCardContent";

const DepthCardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));
DepthCardFooter.displayName = "DepthCardFooter";

export {
  DepthCard,
  DepthCardHeader,
  DepthCardTitle,
  DepthCardDescription,
  DepthCardContent,
  DepthCardFooter,
};
