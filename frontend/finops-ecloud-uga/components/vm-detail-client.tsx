"use client";

import { Server, Activity, Package, Users } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import type { Vm, Metric, SystemUser, InstalledPackage } from "@/types";

interface Props {
  vm:          Vm;
  metrics:     Metric[];
  systemUsers: SystemUser[];
  packages:    InstalledPackage[];
}

export function VmDetailClient({ vm, metrics, systemUsers, packages }: Props) {
  const chartData = metrics
    .slice(-24)
    .map((m) => ({
      time: format(new Date(m.timestamp), "HH:mm", { locale: fr }),
      cpu:  parseFloat(m.cpuUsagePercent),
      ram:  parseFloat(m.ramUsagePercent),
    }));

  const statusColor = vm.status === "running" ? "#10b981" : vm.status === "error" ? "#f43f5e" : "#94a3b8";

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 p-6 border rounded-xl shadow-sm"
           style={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}>
        <div className="flex gap-5 items-center">
          <div className="p-4 rounded-xl" style={{ backgroundColor: "hsl(var(--primary) / 0.05)" }}>
            <Server className="w-8 h-8" style={{ color: "hsl(var(--primary))" }} />
          </div>
          <div>
            <h1 className="text-2xl font-display font-semibold" style={{ color: "hsl(var(--foreground))" }}>
              {vm.name}
            </h1>
            <div className="flex items-center flex-wrap gap-3 mt-1.5 text-sm"
                 style={{ color: "hsl(var(--muted-foreground))" }}>
              <span>{vm.ip}</span>
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: "hsl(var(--border))" }} />
              <span>{vm.os}</span>
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: "hsl(var(--border))" }} />
              <span className="flex items-center gap-1.5 font-medium" style={{ color: statusColor }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
                {vm.status}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-6 text-right md:pr-4">
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold"
               style={{ color: "hsl(var(--muted-foreground))" }}>Specs</p>
            <p className="text-sm font-medium mt-1" style={{ color: "hsl(var(--foreground))" }}>
              {vm.cpuCores}c / {vm.ramGb}G / {vm.storageGb}G
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold"
               style={{ color: "hsl(var(--muted-foreground))" }}>Cost Run Rate</p>
            <p className="text-sm font-medium mt-1" style={{ color: "hsl(var(--foreground))" }}>
              ${(parseFloat(vm.hourlyCost) * 730).toFixed(2)}/mo
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="metrics" className="w-full">
        <TabsList className="bg-transparent border-b w-full justify-start rounded-none h-12 p-0 space-x-6"
                  style={{ borderColor: "hsl(var(--border))" }}>
          {[
            { value: "metrics",  label: "Metrics",      icon: Activity },
            { value: "users",    label: "System Users", icon: Users },
            { value: "packages", label: "Packages",     icon: Package },
          ].map(({ value, label, icon: Icon }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 rounded-none px-0 h-12 flex gap-2"
              style={{ borderColor: "hsl(var(--primary))" }}
            >
              <Icon className="w-4 h-4" /> {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Metrics tab */}
        <TabsContent value="metrics" className="pt-6">
          <Card className="glass-card border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-display font-medium text-lg"
                         style={{ color: "hsl(var(--foreground))" }}>
                Resource Utilization (24h)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {chartData.length > 0 ? (
                <div className="h-[400px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="ramGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="time" axisLine={false} tickLine={false}
                             tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} dy={10} />
                      <YAxis axisLine={false} tickLine={false}
                             tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                             tickFormatter={(v) => `${v}%`} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", borderRadius: "8px", border: "1px solid hsl(var(--border))" }} />
                      <Area type="monotone" dataKey="cpu" name="CPU Usage"
                            stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#cpuGrad)" />
                      <Area type="monotone" dataKey="ram" name="RAM Usage"
                            stroke="hsl(var(--accent))"  strokeWidth={2} fillOpacity={1} fill="url(#ramGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-sm"
                     style={{ color: "hsl(var(--muted-foreground))" }}>
                  Insufficient metrics data for this instance.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* System users tab */}
        <TabsContent value="users" className="pt-6">
          <Card className="glass-card border-none shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="font-medium uppercase tracking-wider text-xs border-b"
                     style={{ backgroundColor: "hsl(var(--muted) / 0.3)", color: "hsl(var(--muted-foreground))", borderColor: "hsl(var(--border))" }}>
                <tr>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">CPU Share</th>
                  <th className="px-6 py-4">RAM Allocation</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "hsl(var(--border))" }}>
                {systemUsers.length === 0 ? (
                  <tr><td colSpan={3} className="px-6 py-8 text-center"
                          style={{ color: "hsl(var(--muted-foreground))" }}>No users detected.</td></tr>
                ) : (
                  systemUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-muted/10">
                      <td className="px-6 py-4 font-medium flex items-center gap-2">
                        <Users className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
                        {u.username}
                      </td>
                      <td className="px-6 py-4" style={{ color: "hsl(var(--muted-foreground))" }}>
                        {parseFloat(u.cpuUsage).toFixed(1)}%
                      </td>
                      <td className="px-6 py-4" style={{ color: "hsl(var(--muted-foreground))" }}>
                        {parseFloat(u.ramUsage).toFixed(1)}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </TabsContent>

        {/* Packages tab */}
        <TabsContent value="packages" className="pt-6">
          <Card className="glass-card border-none shadow-sm overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="font-medium uppercase tracking-wider text-xs border-b"
                     style={{ backgroundColor: "hsl(var(--muted) / 0.3)", color: "hsl(var(--muted-foreground))", borderColor: "hsl(var(--border))" }}>
                <tr>
                  <th className="px-6 py-4">Package Name</th>
                  <th className="px-6 py-4">Version</th>
                  <th className="px-6 py-4">Est. Surcharge</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "hsl(var(--border))" }}>
                {packages.length === 0 ? (
                  <tr><td colSpan={3} className="px-6 py-8 text-center"
                          style={{ color: "hsl(var(--muted-foreground))" }}>No packages tracked.</td></tr>
                ) : (
                  packages.map((pkg) => (
                    <tr key={pkg.id} className="hover:bg-muted/10">
                      <td className="px-6 py-4 font-medium flex items-center gap-2">
                        <Package className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
                        {pkg.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs" style={{ color: "hsl(var(--muted-foreground))" }}>
                        {pkg.version}
                      </td>
                      <td className="px-6 py-4" style={{ color: "hsl(var(--muted-foreground))" }}>
                        ${parseFloat(pkg.estimatedCost).toFixed(3)}/hr
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
