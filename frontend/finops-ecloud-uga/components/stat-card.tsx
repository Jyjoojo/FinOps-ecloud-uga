import { type ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: number; isPositive: boolean };
  className?: string;
}

export function StatCard({ title, value, icon, trend, className }: StatCardProps) {
  return (
    <Card className={cn("glass-card border-none shadow-sm overflow-hidden group", className)}>
      <CardContent className="p-6 relative">
        {/* Background watermark icon */}
        <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300 group-hover:scale-110 transform">
          <div className="w-24 h-24">{icon}</div>
        </div>

        <div className="flex justify-between items-start mb-4">
          <p className="text-sm font-medium uppercase tracking-wide"
             style={{ color: "hsl(var(--muted-foreground))" }}>
            {title}
          </p>
          <div className="p-2 rounded-md"
               style={{ backgroundColor: "hsl(var(--primary) / 0.05)", color: "hsl(var(--primary))" }}>
            {icon}
          </div>
        </div>

        <h3 className="text-3xl font-display font-semibold"
            style={{ color: "hsl(var(--foreground))" }}>
          {value}
        </h3>

        {trend && (
          <div className="mt-4 flex items-center gap-1.5 text-sm font-medium">
            <span
              className="px-1.5 py-0.5 rounded-sm"
              style={{
                color:           trend.isPositive ? "#15803d" : "#be123c",
                backgroundColor: trend.isPositive ? "#f0fdf4" : "#fff1f2",
              }}
            >
              {trend.isPositive ? "+" : "-"}{Math.abs(trend.value)}%
            </span>
            <span style={{ color: "hsl(var(--muted-foreground))" }}>vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
