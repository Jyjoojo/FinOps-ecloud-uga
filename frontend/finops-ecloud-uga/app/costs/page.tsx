import { MOCK_DASHBOARD_SUMMARY, MOCK_COST_BREAKDOWN } from "@/lib/mock-data";
import { CostChart } from "@/components/cost-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, BarChart3 } from "lucide-react";

export default function CostsPage() {
  const summary = MOCK_DASHBOARD_SUMMARY;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
          Cost Analysis
        </h1>
        <p className="mt-1 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
          Financial breakdown and forecasting for infrastructure.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Monthly estimate */}
        <Card className="glass-card border-none shadow-sm"
              style={{ background: "linear-gradient(to bottom right, hsl(var(--primary)), hsl(var(--primary) / 0.85))" }}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <p className="text-sm font-medium uppercase tracking-wider"
                 style={{ color: "rgba(255,255,255,0.7)" }}>
                Estimated Monthly
              </p>
              <DollarSign className="w-5 h-5" style={{ color: "rgba(255,255,255,0.4)" }} />
            </div>
            <h3 className="text-4xl font-display font-bold mt-2 text-white">
              ${(summary.totalCost * 730).toFixed(2)}
            </h3>
            <div className="mt-4 flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
              <TrendingUp className="w-4 h-4 text-emerald-300" />
              <span>+2.4% vs last month</span>
            </div>
          </CardContent>
        </Card>

        {/* Optimization insight */}
        <Card className="glass-card border-none shadow-sm md:col-span-2">
          <CardContent className="p-6 flex flex-col justify-center h-full">
            <h3 className="text-sm font-medium uppercase tracking-wider"
                style={{ color: "hsl(var(--muted-foreground))" }}>
              Cost Optimization Insight
            </h3>
            <p className="mt-2 text-lg" style={{ color: "hsl(var(--foreground))" }}>
              Downsizing <span className="font-semibold">dev-db-01</span> during off-hours could save approximately{" "}
              <span className="font-semibold" style={{ color: "#059669" }}>$42.50</span> per month.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cost distribution chart */}
      <Card className="glass-card border-none shadow-sm">
        <CardHeader>
          <CardTitle className="font-display font-medium text-lg flex items-center gap-2"
                     style={{ color: "hsl(var(--foreground))" }}>
            <BarChart3 className="w-5 h-5" style={{ color: "hsl(var(--muted-foreground))" }} />
            Cost Distribution by Instance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CostChart data={MOCK_COST_BREAKDOWN} />
        </CardContent>
      </Card>
    </div>
  );
}
