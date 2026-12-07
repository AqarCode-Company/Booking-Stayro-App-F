import { useState } from "react";
import { Search, Filter, Grid, List, Plus, MapPin, Bed, Bath, Square, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const properties = [
  {
    id: 1,
    title: "Luxury Villa in Beverly Hills",
    address: "1234 Sunset Blvd, Beverly Hills, CA",
    price: 4500000,
    beds: 5,
    baths: 4,
    sqft: 4500,
    status: "For Sale",
    type: "Villa",
    agent: "John Smith",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=400&h=300&fit=crop",
  },
  {
    id: 2,
    title: "Modern Downtown Penthouse",
    address: "789 Main St, Los Angeles, CA",
    price: 2100000,
    beds: 3,
    baths: 2,
    sqft: 2200,
    status: "For Sale",
    type: "Penthouse",
    agent: "Sarah Johnson",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop",
  },
  {
    id: 3,
    title: "Beachfront Condo",
    address: "456 Ocean Dr, Malibu, CA",
    price: 1800000,
    beds: 2,
    baths: 2,
    sqft: 1800,
    status: "Under Contract",
    type: "Condo",
    agent: "Mike Davis",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop",
  },
  {
    id: 4,
    title: "Mountain View Estate",
    address: "321 Highland Ave, Pasadena, CA",
    price: 3200000,
    beds: 4,
    baths: 3,
    sqft: 3800,
    status: "For Sale",
    type: "Estate",
    agent: "Lisa Chen",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&h=300&fit=crop",
  },
  {
    id: 5,
    title: "Contemporary City Loft",
    address: "555 Arts District, LA, CA",
    price: 950000,
    beds: 1,
    baths: 1,
    sqft: 1200,
    status: "For Rent",
    type: "Loft",
    agent: "James Wilson",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400&h=300&fit=crop",
  },
  {
    id: 6,
    title: "Historic Mansion",
    address: "888 Heritage Rd, Hancock Park, CA",
    price: 8500000,
    beds: 7,
    baths: 6,
    sqft: 8200,
    status: "For Sale",
    type: "Mansion",
    agent: "Emma Roberts",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=400&h=300&fit=crop",
  },
];

const statusColors: Record<string, string> = {
  "For Sale": "badge-success",
  "For Rent": "badge-primary",
  "Under Contract": "badge-warning",
  "Sold": "text-muted-foreground bg-muted border-muted",
};

export default function Properties() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [searchFocused, setSearchFocused] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Properties</h1>
          <p className="text-muted-foreground">Manage your property listings</p>
        </div>
        <Button className="btn-primary-gradient gap-2">
          <Plus className="h-4 w-4" />
          Add Property
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="card-depth p-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
          {/* Search */}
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
              placeholder="Search properties..."
              className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Filter Buttons */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="rounded-xl gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </Button>
              <select className="input-depth text-sm py-2 px-3">
                <option>All Types</option>
                <option>Villa</option>
                <option>Condo</option>
                <option>Penthouse</option>
                <option>Estate</option>
              </select>
              <select className="input-depth text-sm py-2 px-3">
                <option>All Status</option>
                <option>For Sale</option>
                <option>For Rent</option>
                <option>Under Contract</option>
              </select>
            </div>

            {/* View Toggle */}
            <div className="flex items-center border border-border rounded-xl p-1">
              <button
                onClick={() => setView("grid")}
                className={cn(
                  "p-2 rounded-lg transition-all duration-200",
                  view === "grid"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setView("list")}
                className={cn(
                  "p-2 rounded-lg transition-all duration-200",
                  view === "list"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Properties Grid */}
      <div className={cn(
        "grid gap-6",
        view === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
      )}>
        {properties.map((property, index) => (
          <div
            key={property.id}
            className={cn(
              "card-depth overflow-hidden group cursor-pointer animate-fade-in",
              view === "list" && "flex"
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Image */}
            <div className={cn(
              "relative overflow-hidden",
              view === "grid" ? "h-48" : "w-64 h-48 flex-shrink-0"
            )}>
              <img
                src={property.image}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute top-3 left-3">
                <span className={statusColors[property.status]}>{property.status}</span>
              </div>
              <div className="absolute top-3 right-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="p-1.5 rounded-lg bg-background/80 backdrop-blur-sm border border-border/50 hover:bg-background transition-colors">
                      <MoreVertical className="h-4 w-4 text-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="shadow-elevated rounded-xl">
                    <DropdownMenuItem className="cursor-pointer rounded-lg">View Details</DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer rounded-lg">Edit Property</DropdownMenuItem>
                    <DropdownMenuItem className="cursor-pointer rounded-lg text-destructive">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Content */}
            <div className="p-5 flex-1">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                  {property.title}
                </h3>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mb-3">
                <MapPin className="h-3.5 w-3.5" />
                <span className="truncate">{property.address}</span>
              </div>
              <p className="text-xl font-bold text-primary mb-4">
                {formatPrice(property.price)}
              </p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Bed className="h-4 w-4" />
                  <span>{property.beds}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Bath className="h-4 w-4" />
                  <span>{property.baths}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Square className="h-4 w-4" />
                  <span>{property.sqft.toLocaleString()} sqft</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Agent: {property.agent}</span>
                <span className="badge-primary">{property.type}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
