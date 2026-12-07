import { Building2, Users, Handshake, DollarSign, TrendingUp, ArrowUpRight } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { SalesPipelineChart } from "@/components/dashboard/SalesPipelineChart";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { UpcomingAppointments } from "@/components/dashboard/UpcomingAppointments";

const kpis = [
  {
    title: "Total Properties",
    value: "1,284",
    change: { value: 12.5, type: "increase" as const },
    icon: Building2,
  },
  {
    title: "Active Clients",
    value: "3,429",
    change: { value: 8.2, type: "increase" as const },
    icon: Users,
  },
  {
    title: "Active Deals",
    value: "89",
    change: { value: 2.1, type: "decrease" as const },
    icon: Handshake,
  },
  {
    title: "Revenue (MTD)",
    value: "$2.4M",
    change: { value: 24.5, type: "increase" as const },
    icon: DollarSign,
  },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your real estate overview.</p>
        </div>
        <button className="btn-primary-gradient flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Generate Report
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => (
          <div
            key={kpi.title}
            className="animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <KpiCard {...kpi} />
          </div>
        ))}
      </div>

      {/* Charts & Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <SalesPipelineChart />
        <RecentActivity />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingAppointments />
        <div className="card-depth p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Quick Stats</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
              <p className="text-sm text-muted-foreground">Avg. Deal Size</p>
              <p className="text-2xl font-bold text-foreground">$847K</p>
            </div>
            <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
              <p className="text-sm text-muted-foreground">Conversion Rate</p>
              <p className="text-2xl font-bold text-foreground">24.8%</p>
            </div>
            <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
              <p className="text-sm text-muted-foreground">Avg. Days to Close</p>
              <p className="text-2xl font-bold text-foreground">32</p>
            </div>
            <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
              <p className="text-sm text-muted-foreground">Active Agents</p>
              <p className="text-2xl font-bold text-foreground">48</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
