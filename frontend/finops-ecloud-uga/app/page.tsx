import { Server, Cpu, HardDrive, DollarSign, Activity } from "lucide-react";
import { StatCard }  from "@/components/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardChart } from "@/components/dashboard-chart";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  machinesApi, metriquesApi, coutsApi,
  adaptMetriques, type MetriqueDetail,
} from "@/lib/api";
import { MOCK_TREND_DATA, MOCK_ACTIVITIES } from "@/lib/mock-data";

export default async function DashboardPage() {
  const [machines, metriquesDetail, couts] = await Promise.all([
    machinesApi.lister().catch(() => []),
    metriquesApi.details({ limit: 1000 }).catch(() => [] as MetriqueDetail[]),
    coutsApi.lister({ limit: 500 }).catch(() => []),
  ]);

  // ── Stats par machine (CPU cores, RAM, disque) depuis /statistiques ───────
  const statsParMachine = await Promise.all(
    machines.map((m) =>
      metriquesApi.statistiques(m.id_machine).catch(() => null)
    )
  );

  // Aggregate CPU = somme des cpu_moyen (nb cores) de toutes les machines
  const totalCpu = statsParMachine.reduce((sum, s) => {
    return sum + Math.round(s?.cpu_moyen ?? s?.cpu_dernier ?? 0);
  }, 0);

  // Total storage = somme des disque_moyen de toutes les machines (en GB)
  const totalStorage = statsParMachine.reduce((sum, s) => {
    return sum + Math.round(s?.disque_moyen ?? s?.disque_dernier ?? 0);
  }, 0);

  // ── Coût mensuel total ────────────────────────────────────────────────────
  const coutsMois = couts.filter((c) => c.periode === "mois");
  const totalCoutMensuel = coutsMois.reduce((sum, c) => sum + c.montant, 0);

  // Si pas de coûts calculés → essayer de les récupérer par machine
  let monthlyTotal = totalCoutMensuel;
  if (monthlyTotal === 0 && machines.length > 0) {
    const totaux = await Promise.all(
      machines.map((m) =>
        coutsApi.total(m.id_machine, { periode: "mois" }).catch(() => null)
      )
    );
    monthlyTotal = totaux.reduce((sum, t) => sum + (t?.total ?? 0), 0);
  }

  // ── Trend 14 fenêtres ────────────────────────────────────────────────────
  const metrics = adaptMetriques(metriquesDetail);
  const now = new Date();
  const trendData = metrics.length > 0
    ? Array.from({ length: 14 }, (_, i) => {
        const t = new Date(now.getTime() - (13 - i) * 2 * 3600 * 1000);
        const w = metrics.filter((m) => {
          const ts = new Date(m.timestamp).getTime();
          return ts >= t.getTime() - 3600000 && ts < t.getTime() + 3600000;
        });
        const avg = (arr: number[]) =>
          arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0;
        return {
          date: format(t, "dd MMM", { locale: fr }),
          cpu:  avg(w.map((m) => parseFloat(m.cpuUsagePercent))),
          ram:  avg(w.map((m) => parseFloat(m.ramUsagePercent))),
        };
      })
    : MOCK_TREND_DATA;

  // ── Activité récente ──────────────────────────────────────────────────────
  const activities = metriquesDetail.length > 0
    ? metriquesDetail
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 6)
        .map((m, i) => ({
          id: i,
          action: `${m.nom_machine ?? "VM"} — ${m.type_ressource_nom ?? "?"}: ${m.valeur.toFixed(1)}${m.type_ressource_unite ?? ""}`,
          timestamp: m.timestamp,
        }))
    : MOCK_ACTIVITIES.map((a, i) => ({ id: i, action: a.action, timestamp: a.timestamp }));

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
        <StatCard title="Total Instances" value={machines.length}
          icon={<Server className="w-5 h-5" />} trend={{ value: 12, isPositive: true }} />
        <StatCard title="Aggregate CPU" value={`${totalCpu} Cores`}
          icon={<Cpu className="w-5 h-5" />} />
        <StatCard title="Total Storage" value={`${totalStorage} GB`}
          icon={<HardDrive className="w-5 h-5" />} />
        <StatCard title="Monthly Run Rate"
          value={monthlyTotal > 0 ? `€${monthlyTotal.toFixed(2)}` : "—"}
          icon={<DollarSign className="w-5 h-5" />}
          trend={{ value: 4.2, isPositive: false }}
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
          <CardContent><DashboardChart data={trendData} /></CardContent>
        </Card>

        <Card className="glass-card border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-display font-medium text-lg"
                       style={{ color: "hsl(var(--foreground))" }}>
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </div>
    </>
  );
}
