import { useState } from "react";
import { Plus, MoreVertical, DollarSign, User, Building2, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Deal {
  id: string;
  title: string;
  client: string;
  value: number;
  property: string;
  agent: string;
  priority: "high" | "medium" | "low";
  daysInStage: number;
}

interface Stage {
  id: string;
  name: string;
  color: string;
  deals: Deal[];
}

const initialStages: Stage[] = [
  {
    id: "new",
    name: "New",
    color: "bg-blue-500",
    deals: [
      {
        id: "1",
        title: "Beverly Hills Villa",
        client: "Emma Wilson",
        value: 4500000,
        property: "1234 Sunset Blvd",
        agent: "John Smith",
        priority: "high",
        daysInStage: 2,
      },
      {
        id: "2",
        title: "Marina Condo",
        client: "David Lee",
        value: 890000,
        property: "555 Marina Way",
        agent: "Sarah Johnson",
        priority: "medium",
        daysInStage: 5,
      },
    ],
  },
  {
    id: "qualified",
    name: "Qualified",
    color: "bg-primary",
    deals: [
      {
        id: "3",
        title: "Downtown Penthouse",
        client: "Michael Chen",
        value: 2100000,
        property: "789 Main St",
        agent: "Lisa Chen",
        priority: "high",
        daysInStage: 8,
      },
    ],
  },
  {
    id: "negotiation",
    name: "Negotiation",
    color: "bg-warning",
    deals: [
      {
        id: "4",
        title: "Malibu Beach House",
        client: "Jennifer Taylor",
        value: 3200000,
        property: "456 Ocean Dr",
        agent: "Mike Davis",
        priority: "high",
        daysInStage: 12,
      },
      {
        id: "5",
        title: "City Loft",
        client: "Robert Brown",
        value: 750000,
        property: "321 Arts District",
        agent: "Emma Roberts",
        priority: "low",
        daysInStage: 3,
      },
    ],
  },
  {
    id: "closed",
    name: "Closed Won",
    color: "bg-success",
    deals: [
      {
        id: "6",
        title: "Mountain Estate",
        client: "Amanda White",
        value: 5800000,
        property: "888 Highland Ave",
        agent: "John Smith",
        priority: "high",
        daysInStage: 1,
      },
    ],
  },
];

const priorityColors = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-warning/10 text-warning border-warning/20",
  low: "bg-muted text-muted-foreground border-muted",
};

export default function Deals() {
  const [stages] = useState<Stage[]>(initialStages);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    return `$${(value / 1000).toFixed(0)}K`;
  };

  const getStageTotal = (deals: Deal[]) => {
    return deals.reduce((sum, deal) => sum + deal.value, 0);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Deals Pipeline</h1>
          <p className="text-muted-foreground">Track and manage your deals</p>
        </div>
        <Button className="btn-primary-gradient gap-2">
          <Plus className="h-4 w-4" />
          New Deal
        </Button>
      </div>

      {/* Pipeline Summary */}
      <div className="card-depth p-4">
        <div className="flex items-center gap-8 overflow-x-auto">
          <div>
            <p className="text-sm text-muted-foreground">Total Pipeline Value</p>
            <p className="text-2xl font-bold text-foreground">
              ${(stages.reduce((sum, stage) => sum + getStageTotal(stage.deals), 0) / 1000000).toFixed(1)}M
            </p>
          </div>
          <div className="h-12 w-px bg-border" />
          <div>
            <p className="text-sm text-muted-foreground">Active Deals</p>
            <p className="text-2xl font-bold text-foreground">
              {stages.reduce((sum, stage) => sum + stage.deals.length, 0)}
            </p>
          </div>
          <div className="h-12 w-px bg-border" />
          <div>
            <p className="text-sm text-muted-foreground">Avg. Deal Size</p>
            <p className="text-2xl font-bold text-foreground">
              ${(stages.reduce((sum, stage) => sum + getStageTotal(stage.deals), 0) / 
                stages.reduce((sum, stage) => sum + stage.deals.length, 0) / 1000000).toFixed(2)}M
            </p>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin">
        {stages.map((stage, stageIndex) => (
          <div
            key={stage.id}
            className="flex-shrink-0 w-80 animate-fade-in"
            style={{ animationDelay: `${stageIndex * 100}ms` }}
          >
            {/* Stage Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={cn("w-3 h-3 rounded-full", stage.color)} />
                <h3 className="font-semibold text-foreground">{stage.name}</h3>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {stage.deals.length}
                </span>
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                {formatCurrency(getStageTotal(stage.deals))}
              </span>
            </div>

            {/* Stage Column */}
            <div className="space-y-3 min-h-[500px] p-3 rounded-2xl bg-muted/30 border border-border/50">
              {stage.deals.map((deal, dealIndex) => (
                <div
                  key={deal.id}
                  className={cn(
                    "kanban-card animate-scale-in",
                  )}
                  style={{ animationDelay: `${(stageIndex * 100) + (dealIndex * 50)}ms` }}
                >
                  {/* Accent Bar */}
                  <div className={cn("absolute top-0 left-0 right-0 h-1 rounded-t-xl", stage.color)} />
                  
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground/50 cursor-grab" />
                      <h4 className="font-medium text-foreground text-sm">{deal.title}</h4>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-1 rounded-lg hover:bg-muted transition-colors">
                          <MoreVertical className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="shadow-elevated rounded-xl">
                        <DropdownMenuItem className="cursor-pointer rounded-lg">View Details</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer rounded-lg">Edit Deal</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer rounded-lg">Move to Stage</DropdownMenuItem>
                        <DropdownMenuItem className="cursor-pointer rounded-lg text-destructive">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Deal Info */}
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <User className="h-3.5 w-3.5" />
                      <span>{deal.client}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="h-3.5 w-3.5" />
                      <span className="truncate">{deal.property}</span>
                    </div>
                  </div>

                  {/* Deal Value */}
                  <div className="flex items-center gap-1 mb-3">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <span className="text-lg font-bold text-foreground">
                      {formatCurrency(deal.value)}
                    </span>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-border/50">
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full border",
                      priorityColors[deal.priority]
                    )}>
                      {deal.priority} priority
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {deal.daysInStage}d in stage
                    </span>
                  </div>
                </div>
              ))}

              {/* Add Deal Button */}
              <button className="w-full p-3 rounded-xl border border-dashed border-border/50 text-sm text-muted-foreground hover:border-primary/50 hover:text-primary transition-all duration-200 flex items-center justify-center gap-2">
                <Plus className="h-4 w-4" />
                Add Deal
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
