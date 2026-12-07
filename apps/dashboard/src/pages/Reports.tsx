import { Download, TrendingUp, TrendingDown, DollarSign, Building2, Users, Handshake } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Button } from "@/components/ui/button";
import { DepthCard, DepthCardContent, DepthCardHeader, DepthCardTitle } from "@/components/ui/depth-card";
import { cn } from "@/lib/utils";

const revenueData = [
  { month: "Jan", revenue: 2400000, target: 2000000 },
  { month: "Feb", revenue: 1800000, target: 2000000 },
  { month: "Mar", revenue: 3200000, target: 2200000 },
  { month: "Apr", revenue: 2800000, target: 2400000 },
  { month: "May", revenue: 4100000, target: 2600000 },
  { month: "Jun", revenue: 3600000, target: 2800000 },
];

const propertyTypeData = [
  { name: "Villa", value: 35, color: "hsl(270, 91%, 65%)" },
  { name: "Condo", value: 25, color: "hsl(142, 76%, 36%)" },
  { name: "Penthouse", value: 20, color: "hsl(38, 92%, 50%)" },
  { name: "Estate", value: 12, color: "hsl(200, 80%, 50%)" },
  { name: "Other", value: 8, color: "hsl(250, 20%, 60%)" },
];

const dealsByAgentData = [
  { agent: "John S.", deals: 12 },
  { agent: "Sarah J.", deals: 10 },
  { agent: "Lisa C.", deals: 14 },
  { agent: "Mike D.", deals: 8 },
  { agent: "Emma R.", deals: 5 },
];

const kpis = [
  {
    title: "Total Revenue",
    value: "$17.9M",
    change: { value: 23.5, type: "increase" as const },
    icon: DollarSign,
    description: "Year to date",
  },
  {
    title: "Properties Sold",
    value: "142",
    change: { value: 12.8, type: "increase" as const },
    icon: Building2,
    description: "This quarter",
  },
  {
    title: "New Clients",
    value: "284",
    change: { value: 8.2, type: "increase" as const },
    icon: Users,
    description: "This month",
  },
  {
    title: "Avg. Deal Size",
    value: "$1.26M",
    change: { value: 3.1, type: "decrease" as const },
    icon: Handshake,
    description: "vs last month",
  },
];

export default function Reports() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">Track your performance metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="input-depth text-sm py-2 px-3">
            <option>Last 6 Months</option>
            <option>Last Year</option>
            <option>All Time</option>
          </select>
          <Button className="btn-primary-gradient gap-2">
            <Download className="h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => (
          <DepthCard
            key={kpi.title}
            className={cn("animate-fade-in")}
            style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
          >
            <DepthCardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{kpi.title}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {kpi.change.type === "increase" ? (
                      <TrendingUp className="h-4 w-4 text-success" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    )}
                    <span
                      className={cn(
                        "text-sm font-medium",
                        kpi.change.type === "increase" ? "text-success" : "text-destructive"
                      )}
                    >
                      {kpi.change.value}%
                    </span>
                    <span className="text-xs text-muted-foreground">{kpi.description}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-primary/10">
                  <kpi.icon className="h-5 w-5 text-primary" />
                </div>
              </div>
            </DepthCardContent>
          </DepthCard>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <DepthCard className="lg:col-span-2">
          <DepthCardHeader>
            <div className="flex items-center justify-between">
              <DepthCardTitle>Revenue vs Target</DepthCardTitle>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <span className="text-muted-foreground">Revenue</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
                  <span className="text-muted-foreground">Target</span>
                </div>
              </div>
            </div>
          </DepthCardHeader>
          <DepthCardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(270 91% 65%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(270 91% 65%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(250 20% 90%)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(250 10% 45%)", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(250 10% 45%)", fontSize: 12 }}
                    tickFormatter={(value) => `$${value / 1000000}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(0 0% 100%)",
                      border: "1px solid hsl(250 20% 90%)",
                      borderRadius: "12px",
                      boxShadow: "var(--shadow-elevated)",
                    }}
                    formatter={(value: number) => [`$${(value / 1000000).toFixed(2)}M`, ""]}
                  />
                  <Area
                    type="monotone"
                    dataKey="target"
                    stroke="hsl(250 20% 70%)"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fill="transparent"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(270 91% 65%)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </DepthCardContent>
        </DepthCard>

        {/* Property Types */}
        <DepthCard>
          <DepthCardHeader>
            <DepthCardTitle>Sales by Property Type</DepthCardTitle>
          </DepthCardHeader>
          <DepthCardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={propertyTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {propertyTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(0 0% 100%)",
                      border: "1px solid hsl(250 20% 90%)",
                      borderRadius: "12px",
                    }}
                    formatter={(value: number) => [`${value}%`, ""]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </DepthCardContent>
        </DepthCard>

        {/* Deals by Agent */}
        <DepthCard>
          <DepthCardHeader>
            <DepthCardTitle>Deals by Agent</DepthCardTitle>
          </DepthCardHeader>
          <DepthCardContent>
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dealsByAgentData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(250 20% 90%)" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "hsl(250 10% 45%)", fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="agent"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(250 10% 45%)", fontSize: 12 }}
                    width={60}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(0 0% 100%)",
                      border: "1px solid hsl(250 20% 90%)",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="deals" fill="hsl(270 91% 65%)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </DepthCardContent>
        </DepthCard>
      </div>
    </div>
  );
}
