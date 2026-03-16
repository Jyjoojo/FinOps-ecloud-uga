import { notFound } from "next/navigation";
import {
  machinesApi, metriquesApi, utilisateursApi,
  coutsApi, adaptMachine, adaptMetriques,
  adaptUtilisateur, adaptPaquet,
} from "@/lib/api";
import { VmDetailClient } from "@/components/vm-detail-client";

interface Props { params: Promise<{ id: string }> }

export default async function VmDetailPage({ params }: Props) {
  const { id } = await params;
  const idNum = parseInt(id, 10);
  if (isNaN(idNum)) notFound();

  const [machine, metriquesDetail, users, coutTotal] = await Promise.all([
    machinesApi.obtenir(idNum).catch(() => null),
    metriquesApi.details({ id_machine: idNum, limit: 500 }).catch(() => []),
    utilisateursApi.lister({ id_machine: idNum }).catch(() => []),
    coutsApi.total(idNum, { periode: "mois" }).catch(() => null),
  ]);

  if (!machine) notFound();

  // Calculer le coût si pas encore fait
  let coutMensuel = coutTotal?.total;
  if (!coutMensuel || coutMensuel === 0) {
    try {
      await coutsApi.calculer(idNum, "mois");
      const coutFrais = await coutsApi.total(idNum, { periode: "mois" }).catch(() => null);
      coutMensuel = coutFrais?.total;
    } catch {
      // pas de règle de coût configurée — on laisse undefined
    }
  }

  const stats = await metriquesApi.statistiques(idNum).catch(() => null);
  const vm          = adaptMachine(machine, stats ?? undefined, coutMensuel);
  const metrics     = adaptMetriques(metriquesDetail);
  const systemUsers = users.map((u) => adaptUtilisateur(u, metriquesDetail));
  const packages    = (machine.paquets ?? []).map((p) => adaptPaquet(p, idNum));

  return (
    <VmDetailClient
      vm={vm}
      metrics={metrics}
      systemUsers={systemUsers}
      packages={packages}
      machineId={idNum}
    />
  );
}
