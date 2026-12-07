import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DepthCard, DepthCardHeader, DepthCardTitle, DepthCardContent } from "@/components/ui/depth-card";

const data = [
  { month: "Jan", sales: 4000, leads: 2400 },
  { month: "Feb", sales: 3000, leads: 1398 },
  { month: "Mar", sales: 5000, leads: 3800 },
  { month: "Apr", sales: 2780, leads: 3908 },
  { month: "May", sales: 6890, leads: 4800 },
  { month: "Jun", sales: 5390, leads: 3800 },
  { month: "Jul", sales: 7490, leads: 4300 },
];

export function SalesPipelineChart() {
  return (
    <DepthCard className="col-span-2">
      <DepthCardHeader>
        <div className="flex items-center justify-between">
          <DepthCardTitle>Sales Pipeline</DepthCardTitle>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-primary" />
              <span className="text-muted-foreground">Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-primary/40" />
              <span className="text-muted-foreground">Leads</span>
            </div>
          </div>
        </div>
      </DepthCardHeader>
      <DepthCardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(270 91% 65%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(270 91% 65%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(270 91% 65%)" stopOpacity={0.15} />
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
                tickFormatter={(value) => `$${value / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(0 0% 100%)",
                  border: "1px solid hsl(250 20% 90%)",
                  borderRadius: "12px",
                  boxShadow: "var(--shadow-elevated)",
                }}
                labelStyle={{ color: "hsl(250 15% 15%)", fontWeight: 600 }}
              />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="hsl(270 91% 65%)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorSales)"
              />
              <Area
                type="monotone"
                dataKey="leads"
                stroke="hsl(270 91% 75%)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorLeads)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </DepthCardContent>
    </DepthCard>
  );
}
