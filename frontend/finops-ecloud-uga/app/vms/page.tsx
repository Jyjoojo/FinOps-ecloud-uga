import { machinesApi, metriquesApi, coutsApi, adaptMachine } from "@/lib/api";
import { VmListClient } from "@/components/vm-list-client";
import type { Vm } from "@/types";

export default async function VmsPage() {
  const machines = await machinesApi.lister().catch(() => []);

  // Pour chaque machine : stats réelles (CPU cores, RAM, disque) + coût mensuel
  const vms: Vm[] = await Promise.all(
    machines.map(async (m) => {
      const [stats, coutTotal] = await Promise.all([
        metriquesApi.statistiques(m.id_machine).catch(() => null),
        coutsApi.total(m.id_machine, { periode: "mois" }).catch(() => null),
      ]);
      return adaptMachine(m, stats ?? undefined, coutTotal?.total);
    })
  );

  return <VmListClient initialVms={vms} />;
}
