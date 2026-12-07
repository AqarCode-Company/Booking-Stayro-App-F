import { Clock, MapPin, User } from "lucide-react";
import { DepthCard, DepthCardHeader, DepthCardTitle, DepthCardContent } from "@/components/ui/depth-card";
import { cn } from "@/lib/utils";

const appointments = [
  {
    id: 1,
    client: "Emma Wilson",
    property: "Sunset Boulevard Mansion",
    time: "10:00 AM",
    date: "Today",
    type: "Viewing",
  },
  {
    id: 2,
    client: "James Anderson",
    property: "Marina Bay Condo",
    time: "2:30 PM",
    date: "Today",
    type: "Negotiation",
  },
  {
    id: 3,
    client: "Lisa Chen",
    property: "Downtown Office Space",
    time: "11:00 AM",
    date: "Tomorrow",
    type: "First Meeting",
  },
];

export function UpcomingAppointments() {
  return (
    <DepthCard>
      <DepthCardHeader>
        <div className="flex items-center justify-between">
          <DepthCardTitle>Upcoming Appointments</DepthCardTitle>
          <button className="text-sm text-primary hover:text-primary/80 font-medium transition-colors">
            View Calendar
          </button>
        </div>
      </DepthCardHeader>
      <DepthCardContent>
        <div className="space-y-3">
          {appointments.map((apt, index) => (
            <div
              key={apt.id}
              className={cn(
                "p-4 rounded-xl border border-border/50 transition-all duration-200",
                "hover:border-primary/20 hover:shadow-card cursor-pointer",
                "bg-gradient-to-br from-card to-accent/5",
                "animate-fade-in"
              )}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="badge-primary">{apt.type}</span>
                  <span className="text-xs text-muted-foreground">{apt.date}</span>
                </div>
                <div className="flex items-center gap-1 text-sm font-medium text-primary">
                  <Clock className="h-3.5 w-3.5" />
                  {apt.time}
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">{apt.client}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="truncate">{apt.property}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </DepthCardContent>
    </DepthCard>
  );
}
