import { Server, Cpu, HardDrive, DollarSign, Activity } from "lucide-react";
import { StatCard }  from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MOCK_DASHBOARD_SUMMARY,
  MOCK_ACTIVITIES,
  MOCK_TREND_DATA,
} from "@/lib/mock-data";
import { DashboardChart } from "@/components/dashboard-chart";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function DashboardPage() {
  const summary    = MOCK_DASHBOARD_SUMMARY;
  const activities = MOCK_ACTIVITIES;

  return (
    <>
      <div>
        <h1 className="text-3xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
          Overview
        </h1>
        <p className="mt-1 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
          System-wide resource usage and financial summary.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Instances"
          value={summary.totalVms}
          icon={<Server className="w-5 h-5" />}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Aggregate CPU"
          value={`${summary.totalCpu} Cores`}
          icon={<Cpu className="w-5 h-5" />}
        />
        <StatCard
          title="Total Storage"
          value={`${summary.totalStorage} GB`}
          icon={<HardDrive className="w-5 h-5" />}
        />
        <StatCard
          title="Monthly Run Rate"
          value={`$${(summary.totalCost * 730).toFixed(2)}`}
          icon={<DollarSign className="w-5 h-5" />}
          trend={{ value: 4.2, isPositive: false }}
          className="border border-slate-200 bg-gradient-to-br from-white to-slate-50"
        />
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart — client component */}
        <Card className="lg:col-span-2 glass-card border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-display font-medium text-lg flex items-center gap-2"
                       style={{ color: "hsl(var(--foreground))" }}>
              <Activity className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
              Resource Utilization Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DashboardChart data={MOCK_TREND_DATA} />
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="glass-card border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-display font-medium text-lg"
                       style={{ color: "hsl(var(--foreground))" }}>
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {activities.slice(0, 6).map((activity) => (
                <div key={activity.id} className="flex gap-4">
                  <div
                    className="mt-1 w-2 h-2 rounded-full shrink-0 ring-4"
                    style={{
                      backgroundColor: "hsl(var(--primary) / 0.4)",
                      // ring color via boxShadow
                      boxShadow: "0 0 0 4px hsl(var(--primary) / 0.1)",
                    }}
                  />
                  <div>
                    <p className="text-sm font-medium leading-tight"
                       style={{ color: "hsl(var(--foreground))" }}>
                      {activity.action}
                    </p>
                    <p className="text-xs mt-1" style={{ color: "hsl(var(--muted-foreground))" }}>
                      {format(new Date(activity.timestamp), "dd MMM, HH:mm", { locale: fr })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
