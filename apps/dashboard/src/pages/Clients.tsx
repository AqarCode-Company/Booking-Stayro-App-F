import { useState } from "react";
import { Search, Plus, Filter, Mail, Phone, MoreVertical, TrendingUp, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DepthCard, DepthCardContent, DepthCardHeader, DepthCardTitle } from "@/components/ui/depth-card";

const clients = [
  {
    id: 1,
    name: "Emma Wilson",
    email: "emma.wilson@email.com",
    phone: "+1 (555) 123-4567",
    status: "Active",
    type: "Buyer",
    budget: "$2M - $5M",
    interests: ["Villa", "Penthouse"],
    lastContact: "2 days ago",
    avatar: "EW",
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "m.chen@email.com",
    phone: "+1 (555) 234-5678",
    status: "Hot Lead",
    type: "Buyer",
    budget: "$1M - $2M",
    interests: ["Condo", "Loft"],
    lastContact: "Today",
    avatar: "MC",
  },
  {
    id: 3,
    name: "Sarah Johnson",
    email: "sarah.j@email.com",
    phone: "+1 (555) 345-6789",
    status: "Active",
    type: "Seller",
    budget: "$3.5M",
    interests: ["Estate"],
    lastContact: "1 week ago",
    avatar: "SJ",
  },
  {
    id: 4,
    name: "David Lee",
    email: "david.lee@email.com",
    phone: "+1 (555) 456-7890",
    status: "New",
    type: "Buyer",
    budget: "$500K - $1M",
    interests: ["Apartment", "Condo"],
    lastContact: "Just now",
    avatar: "DL",
  },
  {
    id: 5,
    name: "Jennifer Taylor",
    email: "j.taylor@email.com",
    phone: "+1 (555) 567-8901",
    status: "Negotiating",
    type: "Buyer",
    budget: "$3M - $4M",
    interests: ["Beach House"],
    lastContact: "3 days ago",
    avatar: "JT",
  },
];

const stats = [
  { label: "Total Clients", value: "3,429", change: "+12.5%" },
  { label: "Hot Leads", value: "156", change: "+8.2%" },
  { label: "Conversion Rate", value: "24.8%", change: "+2.1%" },
  { label: "Avg. Budget", value: "$1.8M", change: "+15.3%" },
];

const statusColors: Record<string, string> = {
  "Active": "badge-success",
  "Hot Lead": "bg-destructive/10 text-destructive border border-destructive/20",
  "New": "badge-primary",
  "Negotiating": "badge-warning",
  "Inactive": "bg-muted text-muted-foreground border border-muted",
};

export default function Clients() {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Clients & Leads</h1>
          <p className="text-muted-foreground">Manage your client relationships</p>
        </div>
        <Button className="btn-primary-gradient gap-2">
          <Plus className="h-4 w-4" />
          Add Client
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="card-depth p-4 animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <div className="flex items-end justify-between mt-1">
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <span className="text-xs text-success flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card-depth p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          <div
            className={cn(
              "relative flex items-center rounded-xl border transition-all duration-200 flex-1 max-w-md",
              searchFocused
                ? "border-primary ring-2 ring-primary/20"
                : "border-border bg-muted/50"
            )}
          >
            <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search clients..."
              className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="rounded-xl gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
            <select className="input-depth text-sm py-2 px-3">
              <option>All Status</option>
              <option>Active</option>
              <option>Hot Lead</option>
              <option>New</option>
              <option>Negotiating</option>
            </select>
            <select className="input-depth text-sm py-2 px-3">
              <option>All Types</option>
              <option>Buyer</option>
              <option>Seller</option>
              <option>Investor</option>
            </select>
          </div>
        </div>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {clients.map((client, index) => (
          <DepthCard
            key={client.id}
            className="animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
          >
            <DepthCardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="text-lg font-semibold text-primary">{client.avatar}</span>
                  </div>
                  <div>
                    <DepthCardTitle className="flex items-center gap-2">
                      {client.name}
                      <span className={cn("text-xs rounded-full px-2 py-0.5", statusColors[client.status])}>
                        {client.status}
                      </span>
                    </DepthCardTitle>
                    <p className="text-sm text-muted-foreground">{client.type} • Budget: {client.budget}</p>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-2 rounded-lg hover:bg-muted transition-colors">
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="shadow-elevated rounded-xl">
                    <DropdownMenuItem className="cursor-pointer rounded-lg">View Profile</DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer rounded-lg">Edit Client</DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer rounded-lg">Add Note</DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer rounded-lg text-destructive">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </DepthCardHeader>
            <DepthCardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{client.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{client.phone}</span>
                </div>
                <div className="flex items-center gap-2 pt-2">
                  {client.interests.map((interest) => (
                    <span key={interest} className="badge-primary">
                      {interest}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <span className="text-xs text-muted-foreground">
                    Last contact: {client.lastContact}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="rounded-lg h-8">
                      <Phone className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-lg h-8">
                      <Mail className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </DepthCardContent>
          </DepthCard>
        ))}
      </div>
    </div>
  );
}
