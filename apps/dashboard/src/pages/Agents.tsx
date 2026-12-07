import { Search, Plus, MapPin, Phone, Mail, Star, TrendingUp } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DepthCard, DepthCardContent } from "@/components/ui/depth-card";

const agents = [
  {
    id: 1,
    name: "John Smith",
    role: "Senior Agent",
    email: "john.smith@recrm.com",
    phone: "+1 (555) 123-4567",
    location: "Beverly Hills",
    deals: 45,
    revenue: 12500000,
    rating: 4.9,
    avatar: "JS",
    status: "active",
  },
  {
    id: 2,
    name: "Sarah Johnson",
    role: "Lead Agent",
    email: "sarah.j@recrm.com",
    phone: "+1 (555) 234-5678",
    location: "Malibu",
    deals: 38,
    revenue: 9800000,
    rating: 4.8,
    avatar: "SJ",
    status: "active",
  },
  {
    id: 3,
    name: "Mike Davis",
    role: "Agent",
    email: "m.davis@recrm.com",
    phone: "+1 (555) 345-6789",
    location: "Downtown LA",
    deals: 29,
    revenue: 6200000,
    rating: 4.7,
    avatar: "MD",
    status: "active",
  },
  {
    id: 4,
    name: "Lisa Chen",
    role: "Senior Agent",
    email: "l.chen@recrm.com",
    phone: "+1 (555) 456-7890",
    location: "Pasadena",
    deals: 52,
    revenue: 14200000,
    rating: 4.9,
    avatar: "LC",
    status: "active",
  },
  {
    id: 5,
    name: "James Wilson",
    role: "Agent",
    email: "j.wilson@recrm.com",
    phone: "+1 (555) 567-8901",
    location: "Santa Monica",
    deals: 21,
    revenue: 4500000,
    rating: 4.6,
    avatar: "JW",
    status: "away",
  },
  {
    id: 6,
    name: "Emma Roberts",
    role: "Junior Agent",
    email: "e.roberts@recrm.com",
    phone: "+1 (555) 678-9012",
    location: "Hollywood",
    deals: 12,
    revenue: 2100000,
    rating: 4.5,
    avatar: "ER",
    status: "active",
  },
];

export default function Agents() {
  const [searchFocused, setSearchFocused] = useState(false);

  const formatRevenue = (value: number) => {
    return `$${(value / 1000000).toFixed(1)}M`;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Agents</h1>
          <p className="text-muted-foreground">Manage your team members</p>
        </div>
        <Button className="btn-primary-gradient gap-2">
          <Plus className="h-4 w-4" />
          Add Agent
        </Button>
      </div>

      {/* Search */}
      <div className="card-depth p-4">
        <div
          className={cn(
            "relative flex items-center rounded-xl border transition-all duration-200 max-w-md",
            searchFocused
              ? "border-primary ring-2 ring-primary/20"
              : "border-border bg-muted/50"
          )}
        >
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search agents..."
            className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent, index) => (
          <DepthCard
            key={agent.id}
            className={cn("animate-fade-in cursor-pointer")}
            style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
          >
            <DepthCardContent className="p-6">
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className="relative">
                  <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="text-xl font-bold text-primary">{agent.avatar}</span>
                  </div>
                  <div
                    className={cn(
                      "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-card",
                      agent.status === "active" ? "bg-success" : "bg-warning"
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground">{agent.name}</h3>
                  <p className="text-sm text-muted-foreground">{agent.role}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="h-4 w-4 text-warning fill-warning" />
                    <span className="text-sm font-medium text-foreground">{agent.rating}</span>
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{agent.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span className="truncate">{agent.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{agent.phone}</span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/50">
                <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                  <p className="text-xs text-muted-foreground">Deals Closed</p>
                  <p className="text-lg font-bold text-foreground">{agent.deals}</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/50 border border-border/50">
                  <p className="text-xs text-muted-foreground">Revenue</p>
                  <div className="flex items-center gap-1">
                    <p className="text-lg font-bold text-foreground">{formatRevenue(agent.revenue)}</p>
                    <TrendingUp className="h-3.5 w-3.5 text-success" />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4">
                <Button variant="outline" className="flex-1 rounded-xl">
                  View Profile
                </Button>
                <Button className="flex-1 btn-primary-gradient rounded-xl">
                  Contact
                </Button>
              </div>
            </DepthCardContent>
          </DepthCard>
        ))}
      </div>
    </div>
  );
}
