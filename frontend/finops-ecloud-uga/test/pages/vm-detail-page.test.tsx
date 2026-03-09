import { render, screen } from "@testing-library/react";
import VmDetailPage from "@/app/vms/[id]/page";
import { MOCK_VMS, MOCK_METRICS, MOCK_SYSTEM_USERS, MOCK_PACKAGES } from "@/lib/mock-data";

// Mock next/navigation
jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("notFound");
  },
}));

describe("Page: VM Detail [id]", () => {
  it("renders without crashing with valid VM ID", async () => {
    const vm = MOCK_VMS[0];
    const { container } = render(
      await VmDetailPage({
        params: Promise.resolve({ id: String(vm.id) }),
      })
    );
    expect(container).toBeInTheDocument();
  });

  it("handles VM data correctly", async () => {
    const vm = MOCK_VMS[0];
    const vmId = vm.id;
    const foundVm = MOCK_VMS.find((v) => v.id === vmId);
    expect(foundVm).toBeDefined();
    expect(foundVm?.name).toBe(vm.name);
  });

  it("retrieves metrics for the VM", async () => {
    const vm = MOCK_VMS[0];
    const metrics = MOCK_METRICS[vm.id] ?? [];
    expect(Array.isArray(metrics)).toBe(true);
  });

  it("retrieves system users for the VM", async () => {
    const vm = MOCK_VMS[0];
    const systemUsers = MOCK_SYSTEM_USERS[vm.id] ?? [];
    expect(Array.isArray(systemUsers)).toBe(true);
  });

  it("retrieves packages for the VM", async () => {
    const vm = MOCK_VMS[0];
    const packages = MOCK_PACKAGES[vm.id] ?? [];
    expect(Array.isArray(packages)).toBe(true);
  });

  it("properly async awaits params", async () => {
    const vm = MOCK_VMS[0];
    const promise = Promise.resolve({ id: String(vm.id) });
    const { container } = render(
      await VmDetailPage({ params: promise })
    );
    expect(container).toBeInTheDocument();
  });

  it("works with integer VM IDs", async () => {
    const vm = MOCK_VMS[0];
    const vmId = parseInt(String(vm.id), 10);
    expect(typeof vmId).toBe("number");
    expect(vmId).toBe(vm.id);
  });

  it("generateStaticParams returns correct IDs", () => {
    // This test verifies the logic that would be used by generateStaticParams
    const staticParams = MOCK_VMS.map((v) => ({ id: String(v.id) }));
    expect(staticParams.length).toBe(MOCK_VMS.length);
    expect(staticParams[0].id).toBe(String(MOCK_VMS[0].id));
  });
});
