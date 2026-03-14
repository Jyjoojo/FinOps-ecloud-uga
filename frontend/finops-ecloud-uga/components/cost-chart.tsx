"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

interface CostEntry {
  name: string;
  compute: number;
  storage: number;
  network: number;
}

export function CostChart({ data }: { data: CostEntry[] }) {
  return (
    <div className="h-[400px] w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="hsl(var(--border))" />
          <XAxis
            type="number"
            axisLine={false} tickLine={false}
            tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            tickFormatter={(v) => `$${v}`}
          />
          <YAxis
            dataKey="name" type="category"
            axisLine={false} tickLine={false}
            tick={{ fontSize: 12, fill: "hsl(var(--foreground))", fontWeight: 500 }}
            width={130}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
            contentStyle={{ backgroundColor: "hsl(var(--card))", borderRadius: "8px", border: "1px solid hsl(var(--border))" }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, undefined]}
          />
          <Legend wrapperStyle={{ paddingTop: "20px" }} />
          <Bar dataKey="compute" name="Compute" stackId="a" fill="hsl(var(--primary))"  radius={[0,0,0,0]} />
          <Bar dataKey="storage" name="Storage" stackId="a" fill="hsl(var(--accent))"   radius={[0,0,0,0]} />
          <Bar dataKey="network" name="Network" stackId="a" fill="hsl(var(--muted-foreground))" radius={[0,4,4,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
