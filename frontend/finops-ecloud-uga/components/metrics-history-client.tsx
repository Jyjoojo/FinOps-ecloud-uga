"use client";

import { useState, useMemo } from "react";
import { Activity, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import { format, subHours, subDays } from "date-fns";
import { fr } from "date-fns/locale";
import type { Metric } from "@/types";

type TimeRange = "1h" | "24h" | "7d" | "30d";

const RANGE_LABELS: Record<TimeRange, string> = {
  "1h":  "Last Hour",
  "24h": "Last 24 Hours",
  "7d":  "Last 7 Days",
  "30d": "Last 30 Days",
};

function cutoff(range: TimeRange): Date {
  const now = new Date();
  if (range === "1h")  return subHours(now, 1);
  if (range === "24h") return subHours(now, 24);
  if (range === "7d")  return subDays(now, 7);
  return subDays(now, 30);
}

export function MetricsHistoryClient({ initialMetrics }: { initialMetrics: Metric[] }) {
  const [range, setRange] = useState<TimeRange>("24h");

  const chartData = useMemo(() => {
    const since = cutoff(range);
    return initialMetrics
      .filter((m) => new Date(m.timestamp) >= since)
      .map((m) => ({
        time: format(
          new Date(m.timestamp),
          range === "1h" ? "HH:mm" : "dd MMM HH:mm",
          { locale: fr }
        ),
        cpu: parseFloat(m.cpuUsagePercent),
        ram: parseFloat(m.ramUsagePercent),
      }));
  }, [initialMetrics, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
            Metrics Explorer
          </h1>
          <p className="mt-1 text-sm" style={{ color: "hsl(var(--muted-foreground))" }}>
            Analyze historical performance data across all resources.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Calendar className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
          <Select value={range} onValueChange={(v: TimeRange) => setRange(v)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(RANGE_LABELS) as TimeRange[]).map((r) => (
                <SelectItem key={r} value={r}>{RANGE_LABELS[r]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="glass-card border-none shadow-sm">
        <CardHeader>
          <CardTitle className="font-display font-medium text-lg flex items-center gap-2"
                     style={{ color: "hsl(var(--foreground))" }}>
            <Activity className="w-5 h-5" style={{ color: "hsl(var(--muted-foreground))" }} />
            Global Resource Utilization
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <div className="h-[500px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="mCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="mRam" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false}
                         tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} dy={15} />
                  <YAxis yAxisId="left" axisLine={false} tickLine={false}
                         tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                         tickFormatter={(v) => `${v}%`} />
                  <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false}
                         tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                         tickFormatter={(v) => `${v} MB`} />
                  <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", borderRadius: "8px", border: "1px solid hsl(var(--border))" }} />
                  <Area yAxisId="left" type="monotone" dataKey="cpu" name="CPU Usage (%)"
                        stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#mCpu)" />
                  <Area yAxisId="right" type="monotone" dataKey="ram" name="RAM Usage (MB)"
                        stroke="hsl(var(--accent))"  strokeWidth={2} fillOpacity={1} fill="url(#mRam)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[500px] flex items-center justify-center text-sm"
                 style={{ color: "hsl(var(--muted-foreground))" }}>
              No historical data found for the selected time range.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
