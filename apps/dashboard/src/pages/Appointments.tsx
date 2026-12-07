import { useState } from "react";
import { Plus, ChevronLeft, ChevronRight, Clock, MapPin, User, Video, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DepthCard, DepthCardContent, DepthCardHeader, DepthCardTitle } from "@/components/ui/depth-card";

const appointments = [
  {
    id: 1,
    title: "Property Viewing",
    client: "Emma Wilson",
    property: "Luxury Villa, Beverly Hills",
    time: "10:00 AM - 11:00 AM",
    date: "Today",
    type: "viewing",
    status: "upcoming",
  },
  {
    id: 2,
    title: "Contract Discussion",
    client: "Michael Chen",
    property: "Downtown Penthouse",
    time: "2:30 PM - 3:30 PM",
    date: "Today",
    type: "meeting",
    status: "upcoming",
  },
  {
    id: 3,
    title: "Virtual Tour",
    client: "Sarah Johnson",
    property: "Beachfront Condo",
    time: "11:00 AM - 11:30 AM",
    date: "Tomorrow",
    type: "virtual",
    status: "scheduled",
  },
  {
    id: 4,
    title: "Initial Consultation",
    client: "David Lee",
    property: "N/A",
    time: "4:00 PM - 5:00 PM",
    date: "Tomorrow",
    type: "call",
    status: "scheduled",
  },
  {
    id: 5,
    title: "Final Walkthrough",
    client: "Jennifer Taylor",
    property: "Mountain Estate",
    time: "9:00 AM - 10:30 AM",
    date: "Jan 15",
    type: "viewing",
    status: "scheduled",
  },
];

const calendarDays = [
  { day: "Mon", date: 13, appointments: 2 },
  { day: "Tue", date: 14, appointments: 3, isToday: true },
  { day: "Wed", date: 15, appointments: 1 },
  { day: "Thu", date: 16, appointments: 0 },
  { day: "Fri", date: 17, appointments: 4 },
  { day: "Sat", date: 18, appointments: 2 },
  { day: "Sun", date: 19, appointments: 0 },
];

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  viewing: MapPin,
  meeting: User,
  virtual: Video,
  call: Phone,
};

const typeColors: Record<string, string> = {
  viewing: "bg-primary/10 text-primary",
  meeting: "bg-success/10 text-success",
  virtual: "bg-warning/10 text-warning",
  call: "bg-blue-500/10 text-blue-500",
};

export default function Appointments() {
  const [selectedDate, setSelectedDate] = useState(14);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Appointments</h1>
          <p className="text-muted-foreground">Manage your schedule and meetings</p>
        </div>
        <Button className="btn-primary-gradient gap-2">
          <Plus className="h-4 w-4" />
          New Appointment
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <DepthCard className="lg:col-span-1">
          <DepthCardHeader>
            <div className="flex items-center justify-between">
              <DepthCardTitle>January 2024</DepthCardTitle>
              <div className="flex items-center gap-1">
                <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                </button>
                <button className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          </DepthCardHeader>
          <DepthCardContent>
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day) => (
                <button
                  key={day.date}
                  onClick={() => setSelectedDate(day.date)}
                  className={cn(
                    "flex flex-col items-center p-3 rounded-xl transition-all duration-200",
                    selectedDate === day.date
                      ? "bg-primary text-primary-foreground shadow-lg"
                      : day.isToday
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted"
                  )}
                >
                  <span className="text-xs font-medium opacity-70">{day.day}</span>
                  <span className="text-lg font-bold">{day.date}</span>
                  {day.appointments > 0 && (
                    <div
                      className={cn(
                        "mt-1 flex gap-0.5",
                        selectedDate === day.date && "opacity-80"
                      )}
                    >
                      {Array.from({ length: Math.min(day.appointments, 3) }).map((_, i) => (
                        <div
                          key={i}
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            selectedDate === day.date
                              ? "bg-primary-foreground"
                              : "bg-primary"
                          )}
                        />
                      ))}
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                <p className="text-xs text-muted-foreground">Today</p>
                <p className="text-xl font-bold text-foreground">5</p>
              </div>
              <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                <p className="text-xs text-muted-foreground">This Week</p>
                <p className="text-xl font-bold text-foreground">18</p>
              </div>
            </div>
          </DepthCardContent>
        </DepthCard>

        {/* Appointments List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Upcoming Appointments</h2>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="rounded-xl">
                Today
              </Button>
              <Button variant="outline" size="sm" className="rounded-xl">
                This Week
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {appointments.map((apt, index) => {
              const TypeIcon = typeIcons[apt.type] || MapPin;
              return (
                <DepthCard
                  key={apt.id}
                  className={cn("animate-fade-in cursor-pointer")}
                  style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
                >
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      {/* Type Icon */}
                      <div className={cn("p-3 rounded-xl", typeColors[apt.type])}>
                        <TypeIcon className="h-5 w-5" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold text-foreground">{apt.title}</h3>
                            <p className="text-sm text-muted-foreground">{apt.client}</p>
                          </div>
                          <span
                            className={cn(
                              "text-xs px-2.5 py-1 rounded-full",
                              apt.status === "upcoming"
                                ? "bg-primary/10 text-primary"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {apt.date}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            <span>{apt.time}</span>
                          </div>
                          {apt.property !== "N/A" && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-4 w-4" />
                              <span className="truncate max-w-[200px]">{apt.property}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="rounded-lg">
                          Reschedule
                        </Button>
                        <Button size="sm" className="btn-primary-gradient rounded-lg">
                          Join
                        </Button>
                      </div>
                    </div>
                  </div>
                </DepthCard>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
