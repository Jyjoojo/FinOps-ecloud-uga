import { Server, Cpu, HardDrive, DollarSign, Activity } from "lucide-react";
import { StatCard }  from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardChart } from "@/components/dashboard-chart";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  machinesApi, metriquesApi, coutsApi,
  adaptMachine, adaptMetriques,
} from "@/lib/api";
import type { DashboardSummary } from "@/types";

export default async function DashboardPage() {
  // ── Fetch parallèle ──────────────────────────────────────────────────────
  const [machines, metriquesDetail, couts] = await Promise.all([
    machinesApi.lister().catch(() => []),
    metriquesApi.details({ limit: 500 }).catch(() => []),
    coutsApi.lister({ limit: 100 }).catch(() => []),
  ]);

  // ── Calcul du résumé ─────────────────────────────────────────────────────
  const vms = machines.map(adaptMachine);
  const totalCoutMensuel = couts
    .filter((c) => c.periode === "mois")
    .reduce((sum, c) => sum + c.montant, 0);

  const summary: DashboardSummary = {
    totalVms:     vms.length,
    totalCpu:     0,
    totalRam:     0,
    totalStorage: 0,
    totalCost:    totalCoutMensuel,
  };

  // ── Trend (métriques CPU/RAM des 14 dernières fenêtres de 2h) ────────────
  const metrics = adaptMetriques(metriquesDetail);
  const now = new Date();

  const trendBuckets = Array.from({ length: 14 }, (_, i) => {
    const t = new Date(now.getTime() - (13 - i) * 2 * 3600 * 1000);
    const window = metrics.filter((m) => {
      const ts = new Date(m.timestamp).getTime();
      return ts >= t.getTime() - 3600000 && ts < t.getTime() + 3600000;
    });
    const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
    return {
      date: format(t, "dd MMM", { locale: fr }),
      cpu:  Math.round(avg(window.map((m) => parseFloat(m.cpuUsagePercent)))),
      ram:  Math.round(avg(window.map((m) => parseFloat(m.ramUsagePercent)))),
    };
  });

  // ── Activité récente ──────────────────────────────────────────────────────
  const activities = metriquesDetail
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6)
    .map((m, i) => ({
      id:        i,
      action:    `Collecte — ${m.nom_machine ?? "VM"} · ${m.type_ressource_nom ?? "?"}: ${m.valeur.toFixed(1)}${m.type_ressource_unite ?? ""}`,
      timestamp: m.timestamp,
    }));

  if (activities.length === 0) {
    machines.forEach((m, i) => activities.push({
      id:        i,
      action:    `Machine enregistrée — ${m.nom}`,
      timestamp: m.date_creation,
    }));
  }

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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Instances"  value={summary.totalVms}
          icon={<Server className="w-5 h-5" />} />
        <StatCard title="VMs actives"      value={vms.filter((v) => v.status === "running").length}
          icon={<Cpu className="w-5 h-5" />} />
        <StatCard title="VMs inactives"    value={vms.filter((v) => v.status !== "running").length}
          icon={<HardDrive className="w-5 h-5" />} />
        <StatCard title="Coût mensuel"     value={`${summary.totalCost.toFixed(2)} €`}
          icon={<DollarSign className="w-5 h-5" />}
          className="border border-slate-200 bg-gradient-to-br from-white to-slate-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 glass-card border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-display font-medium text-lg flex items-center gap-2"
                       style={{ color: "hsl(var(--foreground))" }}>
              <Activity className="w-4 h-4" style={{ color: "hsl(var(--muted-foreground))" }} />
              Resource Utilization Trend
            </CardTitle>
          </CardHeader>
          <CardContent><DashboardChart data={trendBuckets} /></CardContent>
        </Card>

        <Card className="glass-card border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-display font-medium text-lg"
                       style={{ color: "hsl(var(--foreground))" }}>
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: "hsl(var(--muted-foreground))" }}>
                Aucune activité récente.
              </p>
            ) : (
              <div className="space-y-6">
                {activities.map((a) => (
                  <div key={a.id} className="flex gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full shrink-0"
                         style={{ backgroundColor: "hsl(var(--primary) / 0.4)", boxShadow: "0 0 0 4px hsl(var(--primary) / 0.1)" }} />
                    <div>
                      <p className="text-sm font-medium leading-tight" style={{ color: "hsl(var(--foreground))" }}>
                        {a.action}
                      </p>
                      <p className="text-xs mt-1" style={{ color: "hsl(var(--muted-foreground))" }}>
                        {format(new Date(a.timestamp), "dd MMM, HH:mm", { locale: fr })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
