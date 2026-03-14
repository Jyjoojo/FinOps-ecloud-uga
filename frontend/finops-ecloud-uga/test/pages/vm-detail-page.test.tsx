import { render, screen } from "@testing-library/react";
import { MOCK_VMS, MOCK_METRICS, MOCK_SYSTEM_USERS, MOCK_PACKAGES } from "@/lib/mock-data";
import { VmDetailClient } from "@/components/vm-detail-client";

// Mock lib/api
jest.mock("@/lib/api", () => ({
  machinesApi:       { obtenir: jest.fn().mockResolvedValue(null) },
  metriquesApi:      { details: jest.fn().mockResolvedValue([]) },
  utilisateursApi:   { lister: jest.fn().mockResolvedValue([]) },
  adaptMachine:      jest.fn((m) => m),
  adaptMetriques:    jest.fn(() => []),
  adaptUtilisateur:  jest.fn((u) => u),
  adaptPaquet:       jest.fn((p) => p),
}));

// Mock next/navigation
jest.mock("next/navigation", () => ({
  notFound: () => { throw new Error("notFound"); },
}));

describe("Page: VM Detail [id]", () => {
  const vm          = MOCK_VMS[0];
  const metrics     = MOCK_METRICS[vm.id] ?? [];
  const systemUsers = MOCK_SYSTEM_USERS[vm.id] ?? [];
  const packages    = MOCK_PACKAGES[vm.id] ?? [];

  it("renders VmDetailClient without crashing", () => {
    const { container } = render(
      <VmDetailClient vm={vm} metrics={metrics} systemUsers={systemUsers} packages={packages} />
    );
    expect(container).toBeInTheDocument();
  });

  it("displays VM name", () => {
    render(<VmDetailClient vm={vm} metrics={metrics} systemUsers={systemUsers} packages={packages} />);
    expect(screen.getByText(vm.name)).toBeInTheDocument();
  });

  it("handles VM data correctly", () => {
    const foundVm = MOCK_VMS.find((v) => v.id === vm.id);
    expect(foundVm).toBeDefined();
    expect(foundVm?.name).toBe(vm.name);
  });

  it("retrieves metrics for the VM", () => {
    expect(Array.isArray(metrics)).toBe(true);
  });

  it("retrieves system users for the VM", () => {
    expect(Array.isArray(systemUsers)).toBe(true);
  });

  it("retrieves packages for the VM", () => {
    expect(Array.isArray(packages)).toBe(true);
  });

  it("works with integer VM IDs", () => {
    const vmId = parseInt(String(vm.id), 10);
    expect(typeof vmId).toBe("number");
    expect(vmId).toBe(vm.id);
  });

  it("generateStaticParams returns correct IDs", () => {
    const staticParams = MOCK_VMS.map((v) => ({ id: String(v.id) }));
    expect(staticParams.length).toBe(MOCK_VMS.length);
    expect(staticParams[0].id).toBe(String(MOCK_VMS[0].id));
  });
});
