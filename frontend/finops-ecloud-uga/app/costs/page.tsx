import { machinesApi, coutsApi, adaptMachine } from "@/lib/api";
import { CostChart } from "@/components/cost-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, BarChart3 } from "lucide-react";

export default async function CostsPage() {
  const [machines, couts] = await Promise.all([
    machinesApi.lister().catch(() => []),
    coutsApi.lister({ limit: 200 }).catch(() => []),
  ]);

  // Coût mensuel total
  const totalMensuel = couts
    .filter((c) => c.periode === "mois")
    .reduce((sum, c) => sum + c.montant, 0);

  // Coût par machine — regroupé depuis les coûts
  const coutParMachine = machines.map((m) => {
    const coutsM = couts.filter((c) => c.id_machine === m.id_machine);
    const total  = coutsM.reduce((s, c) => s + c.montant, 0);
    // Décomposer par type si disponible — sinon on affecte tout en "compute"
    return {
      name:    m.nom,
      compute: total,
      storage: 0,
      network: 0,
    };
  }).filter((x) => x.compute > 0);

  // Machine avec le plus de coût (pour le conseil d'optimisation)
  const machineMax = coutParMachine.sort((a, b) => b.compute - a.compute)[0];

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
              <p className="text-sm font-medium uppercase tracking-wider"
                 style={{ color: "rgba(255,255,255,0.7)" }}>
                Coût mensuel estimé
              </p>
              <DollarSign className="w-5 h-5" style={{ color: "rgba(255,255,255,0.4)" }} />
            </div>
            <h3 className="text-4xl font-display font-bold mt-2 text-white">
              {totalMensuel.toFixed(2)} €
            </h3>
            <div className="mt-4 flex items-center gap-2 text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
              <TrendingUp className="w-4 h-4 text-emerald-300" />
              <span>{machines.length} machine{machines.length > 1 ? "s" : ""} surveillée{machines.length > 1 ? "s" : ""}</span>
            </div>
          </CardContent>
        </Card>

        {/* Insight */}
        <Card className="glass-card border-none shadow-sm md:col-span-2">
          <CardContent className="p-6 flex flex-col justify-center h-full">
            <h3 className="text-sm font-medium uppercase tracking-wider"
                style={{ color: "hsl(var(--muted-foreground))" }}>
              Cost Optimization Insight
            </h3>
            {machineMax ? (
              <p className="mt-2 text-lg" style={{ color: "hsl(var(--foreground))" }}>
                La machine <span className="font-semibold">{machineMax.name}</span> représente le coût le plus élevé avec{" "}
                <span className="font-semibold" style={{ color: "#059669" }}>
                  {machineMax.compute.toFixed(2)} €
                </span>{" "}
                ce mois-ci. Vérifiez si elle peut être optimisée.
              </p>
            ) : (
              <p className="mt-2 text-lg" style={{ color: "hsl(var(--foreground))" }}>
                Aucun coût calculé pour ce mois. Lancez un calcul de coût pour vos machines.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Distribution chart */}
      <Card className="glass-card border-none shadow-sm">
        <CardHeader>
          <CardTitle className="font-display font-medium text-lg flex items-center gap-2"
                     style={{ color: "hsl(var(--foreground))" }}>
            <BarChart3 className="w-5 h-5" style={{ color: "hsl(var(--muted-foreground))" }} />
            Cost Distribution by Instance
          </CardTitle>
        </CardHeader>
        <CardContent>
          {coutParMachine.length > 0 ? (
            <CostChart data={coutParMachine} />
          ) : (
            <div className="h-[300px] flex items-center justify-center text-sm"
                 style={{ color: "hsl(var(--muted-foreground))" }}>
              Aucun coût disponible. Calculez les coûts via <code className="bg-muted px-1 rounded">POST /api/v1/couts/calculer/{"{id}"}</code>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
