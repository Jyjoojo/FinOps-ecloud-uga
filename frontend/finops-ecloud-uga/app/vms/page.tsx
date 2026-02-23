import { MOCK_VMS } from "@/lib/mock-data";
import { VmListClient } from "@/components/vm-list-client";

export default function VmsPage() {
  return <VmListClient initialVms={MOCK_VMS} />;
}
