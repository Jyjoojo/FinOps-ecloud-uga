import { machinesApi, coutsApi, metriquesApi, adaptMachine } from "@/lib/api";
import { CostChart } from "@/components/cost-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, BarChart3 } from "lucide-react";
import { CostCalculateButton } from "@/components/cost-calculate-button";

export default async function CostsPage() {
  const machines = await machinesApi.lister().catch(() => []);

  // Récupérer les coûts et stats pour chaque machine
  const machineData = await Promise.all(
    machines.map(async (m) => {
      const [coutTotal, stats] = await Promise.all([
        coutsApi.total(m.id_machine, { periode: "mois" }).catch(() => null),
        metriquesApi.statistiques(m.id_machine).catch(() => null),
      ]);
      return {
        machine: adaptMachine(m, stats ?? undefined, coutTotal?.total),
        coutMensuel: coutTotal?.total ?? 0,
      };
    })
  );

  const totalMensuel = machineData.reduce((sum, d) => sum + d.coutMensuel, 0);
  const machinesAvecCout = machineData.filter((d) => d.coutMensuel > 0);
  const machinesIdsSansCout = machineData
    .filter((d) => d.coutMensuel === 0)
    .map((d) => d.machine.id);

  // Données pour le graphique
  const costBreakdown = machinesAvecCout.map((d) => ({
    name:    d.machine.name,
    compute: parseFloat((d.coutMensuel * 0.7).toFixed(2)),
    storage: parseFloat((d.coutMensuel * 0.2).toFixed(2)),
    network: parseFloat((d.coutMensuel * 0.1).toFixed(2)),
  }));

  // Machine la plus coûteuse pour l'insight
  const machineMax = machinesAvecCout.sort((a, b) => b.coutMensuel - a.coutMensuel)[0];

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
        {/* Coût mensuel total */}
        <Card className="glass-card border-none shadow-sm"
              style={{ background: "linear-gradient(to bottom right, hsl(var(--primary)), hsl(var(--primary) / 0.85))" }}>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <p className="text-sm font-medium uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.75)" }}>
                Estimated Monthly
              </p>
              <DollarSign className="w-5 h-5" style={{ color: "rgba(255,255,255,0.45)" }} />
            </div>
            <h3 className="text-4xl font-display font-bold mt-2 text-white">
              {totalMensuel > 0 ? `€${totalMensuel.toFixed(2)}` : "—"}
            </h3>
            <div className="mt-4 flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>
              <TrendingUp className="w-4 h-4 text-emerald-300" />
              <span>+2.4% vs last month</span>
            </div>
          </CardContent>
        </Card>

        {/* Insight */}
        <Card className="glass-card border-none shadow-sm md:col-span-2">
          <CardContent className="p-6 flex flex-col justify-center h-full gap-3">
            <h3 className="text-sm font-medium uppercase tracking-wider"
                style={{ color: "hsl(var(--muted-foreground))" }}>
              Cost Optimization Insight
            </h3>
            {machineMax ? (
              <p className="text-lg" style={{ color: "hsl(var(--foreground))" }}>
                La machine <span className="font-semibold">{machineMax.machine.name}</span> est la plus coûteuse avec{" "}
                <span className="font-semibold" style={{ color: "#059669" }}>
                  €{machineMax.coutMensuel.toFixed(2)}
                </span>{" "}
                ce mois-ci.
              </p>
            ) : (
              <p className="text-lg" style={{ color: "hsl(var(--foreground))" }}>
                Aucun coût calculé ce mois-ci.
              </p>
            )}
            {/* Bouton pour calculer les coûts manquants */}
            {machinesIdsSansCout.length > 0 && (
              <CostCalculateButton machineIds={machinesIdsSansCout} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Graphique */}
      <Card className="glass-card border-none shadow-sm">
        <CardHeader>
          <CardTitle className="font-display font-medium text-lg flex items-center gap-2"
                     style={{ color: "hsl(var(--foreground))" }}>
            <BarChart3 className="w-5 h-5" style={{ color: "hsl(var(--muted-foreground))" }} />
            Cost Distribution by Instance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {costBreakdown.length > 0 ? (
            <CostChart data={costBreakdown} />
          ) : (
            <div className="h-[300px] flex flex-col items-center justify-center gap-4"
                 style={{ color: "hsl(var(--muted-foreground))" }}>
              <p className="text-sm">Aucun coût disponible.</p>
              {machines.length > 0 && (
                <CostCalculateButton machineIds={machines.map((m) => m.id_machine)} />
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
