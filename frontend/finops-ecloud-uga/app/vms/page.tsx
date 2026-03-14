import { machinesApi, adaptMachine } from "@/lib/api";
import { VmListClient } from "@/components/vm-list-client";

export default async function VmsPage() {
  const machines = await machinesApi.lister().catch(() => []);
  const vms = machines.map(adaptMachine);
  return <VmListClient initialVms={vms} />;
}
