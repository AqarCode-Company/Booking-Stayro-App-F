import { Building2, Users, Handshake, Calendar } from "lucide-react";
import { DepthCard, DepthCardHeader, DepthCardTitle, DepthCardContent } from "@/components/ui/depth-card";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "property",
    icon: Building2,
    title: "New property listed",
    description: "Luxury Villa in Beverly Hills - $4.5M",
    time: "2 min ago",
    color: "text-primary bg-primary/10",
  },
  {
    id: 2,
    type: "client",
    icon: Users,
    title: "New lead registered",
    description: "Sarah Johnson interested in commercial",
    time: "15 min ago",
    color: "text-success bg-success/10",
  },
  {
    id: 3,
    type: "deal",
    icon: Handshake,
    title: "Deal closed",
    description: "Downtown Penthouse - $2.1M",
    time: "1 hour ago",
    color: "text-warning bg-warning/10",
  },
  {
    id: 4,
    type: "appointment",
    icon: Calendar,
    title: "Viewing scheduled",
    description: "Modern Loft with Michael Chen",
    time: "2 hours ago",
    color: "text-primary bg-primary/10",
  },
  {
    id: 5,
    type: "client",
    icon: Users,
    title: "Client converted",
    description: "David Miller moved to Active",
    time: "3 hours ago",
    color: "text-success bg-success/10",
  },
];

export function RecentActivity() {
  return (
    <DepthCard>
      <DepthCardHeader>
        <div className="flex items-center justify-between">
          <DepthCardTitle>Recent Activity</DepthCardTitle>
          <button className="text-sm text-primary hover:text-primary/80 font-medium transition-colors">
            View All
          </button>
        </div>
      </DepthCardHeader>
      <DepthCardContent>
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div
              key={activity.id}
              className={cn(
                "flex items-start gap-4 p-3 rounded-xl transition-all duration-200",
                "hover:bg-muted/50 cursor-pointer",
                "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className={cn("p-2.5 rounded-xl", activity.color)}>
                <activity.icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{activity.title}</p>
                <p className="text-sm text-muted-foreground truncate">
                  {activity.description}
                </p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {activity.time}
              </span>
            </div>
          ))}
        </div>
      </DepthCardContent>
    </DepthCard>
  );
}
