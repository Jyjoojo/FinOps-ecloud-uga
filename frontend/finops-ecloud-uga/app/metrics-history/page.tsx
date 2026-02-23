import { MetricsHistoryClient } from "@/components/metrics-history-client";
import { MOCK_METRICS } from "@/lib/mock-data";

export default function MetricsHistoryPage() {
  // Flatten all VM metrics into a single list, sorted by timestamp
  const allMetrics = Object.values(MOCK_METRICS)
    .flat()
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return <MetricsHistoryClient initialMetrics={allMetrics} />;
}
