import { notFound } from "next/navigation";
import { MOCK_VMS, MOCK_METRICS, MOCK_SYSTEM_USERS, MOCK_PACKAGES } from "@/lib/mock-data";
import { VmDetailClient } from "@/components/vm-detail-client";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function VmDetailPage({ params }: Props) {
  const { id } = await params;
  const vmId = parseInt(id, 10);

  const vm           = MOCK_VMS.find((v) => v.id === vmId);
  if (!vm) notFound();

  const metrics      = MOCK_METRICS[vmId]      ?? [];
  const systemUsers  = MOCK_SYSTEM_USERS[vmId] ?? [];
  const packages     = MOCK_PACKAGES[vmId]     ?? [];

  return (
    <VmDetailClient
      vm={vm}
      metrics={metrics}
      systemUsers={systemUsers}
      packages={packages}
    />
  );
}

// Pre-render known VM ids
export function generateStaticParams() {
  return MOCK_VMS.map((v) => ({ id: String(v.id) }));
}
