import { notFound } from "next/navigation";
import {
  machinesApi, metriquesApi, utilisateursApi,
  adaptMachine, adaptMetriques, adaptUtilisateur, adaptPaquet,
} from "@/lib/api";
import { VmDetailClient } from "@/components/vm-detail-client";

interface Props { params: Promise<{ id: string }> }

export default async function VmDetailPage({ params }: Props) {
  const { id } = await params;
  const idNum = parseInt(id, 10);
  if (isNaN(idNum)) notFound();

  // Fetch en parallèle
  const [machine, metriquesDetail, users] = await Promise.all([
    machinesApi.obtenir(idNum).catch(() => null),
    metriquesApi.details({ id_machine: idNum, limit: 500 }).catch(() => []),
    utilisateursApi.lister({ id_machine: idNum }).catch(() => []),
  ]);

  if (!machine) notFound();

  const vm           = adaptMachine(machine);
  const metrics      = adaptMetriques(metriquesDetail);
  const systemUsers  = users.map(adaptUtilisateur);
  const packages     = (machine.paquets ?? []).map(adaptPaquet);

  return (
    <VmDetailClient
      vm={vm}
      metrics={metrics}
      systemUsers={systemUsers}
      packages={packages}
    />
  );
}
