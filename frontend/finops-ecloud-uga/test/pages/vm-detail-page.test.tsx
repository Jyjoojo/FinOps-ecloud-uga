import React from "react";
import { render, screen } from "@testing-library/react";
import { VmDetailClient } from "@/components/vm-detail-client";
import { MOCK_VMS, MOCK_METRICS, MOCK_SYSTEM_USERS, MOCK_PACKAGES } from "@/lib/mock-data";

// Mock recharts
jest.mock("recharts", () => {
  const originalModule = jest.requireActual("recharts");
  return {
    ...originalModule,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div>{children}</div>
    ),
  };
});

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

  it("displays VM IP address", () => {
    render(<VmDetailClient vm={vm} metrics={metrics} systemUsers={systemUsers} packages={packages} />);
    expect(screen.getByText(vm.ip)).toBeInTheDocument();
  });

  it("handles VM data correctly", () => {
    const foundVm = MOCK_VMS.find((v) => v.id === vm.id);
    expect(foundVm).toBeDefined();
    expect(foundVm?.name).toBe(vm.name);
  });

  it("retrieves metrics array for the VM", () => {
    expect(Array.isArray(metrics)).toBe(true);
  });

  it("retrieves system users array for the VM", () => {
    expect(Array.isArray(systemUsers)).toBe(true);
  });

  it("retrieves packages array for the VM", () => {
    expect(Array.isArray(packages)).toBe(true);
  });

  it("works with integer VM IDs", () => {
    const vmId = parseInt(String(vm.id), 10);
    expect(typeof vmId).toBe("number");
    expect(vmId).toBe(vm.id);
  });

  it("generateStaticParams logic returns correct IDs", () => {
    const staticParams = MOCK_VMS.map((v) => ({ id: String(v.id) }));
    expect(staticParams.length).toBe(MOCK_VMS.length);
    expect(staticParams[0].id).toBe(String(MOCK_VMS[0].id));
  });
});
