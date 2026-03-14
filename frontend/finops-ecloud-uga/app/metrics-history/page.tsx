import { metriquesApi, adaptMetriques } from "@/lib/api";
import { MetricsHistoryClient } from "@/components/metrics-history-client";
import type { Metric } from "@/types";

export default async function MetricsHistoryPage() {
  // Récupère les 1000 dernières métriques détaillées (toutes VMs)
  const metriquesDetail = await metriquesApi.details({ limit: 1000 }).catch(() => []);
  const metrics: Metric[] = adaptMetriques(metriquesDetail);

  return <MetricsHistoryClient initialMetrics={metrics} />;
}
