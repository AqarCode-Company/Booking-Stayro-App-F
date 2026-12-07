import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    type: "increase" | "decrease" | "neutral";
  };
  icon: LucideIcon;
  iconColor?: string;
  className?: string;
}

export function KpiCard({
  title,
  value,
  change,
  icon: Icon,
  iconColor = "text-primary",
  className,
}: KpiCardProps) {
  return (
    <div
      className={cn(
        "bg-card rounded-2xl border border-border/50 p-6 transition-all duration-200",
        "shadow-card hover:shadow-card-hover hover:border-primary/20",
        "group",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold text-foreground tracking-tight">
            {value}
          </p>
          {change && (
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  "text-sm font-medium",
                  change.type === "increase" && "text-success",
                  change.type === "decrease" && "text-destructive",
                  change.type === "neutral" && "text-muted-foreground"
                )}
              >
                {change.type === "increase" && "+"}
                {change.type === "decrease" && "-"}
                {Math.abs(change.value)}%
              </span>
              <span className="text-xs text-muted-foreground">vs last month</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            "p-3 rounded-xl bg-primary/10 transition-all duration-200",
            "group-hover:bg-primary/15 group-hover:scale-105"
          )}
        >
          <Icon className={cn("h-6 w-6", iconColor)} />
        </div>
      </div>
    </div>
  );
}
