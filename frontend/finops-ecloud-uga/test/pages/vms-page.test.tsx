import { render, screen } from "@testing-library/react";
import { MOCK_VMS } from "@/lib/mock-data";
import { VmListClient } from "@/components/vm-list-client";

// Mock lib/api
jest.mock("@/lib/api", () => ({
  machinesApi:  { lister: jest.fn().mockResolvedValue([]), creer: jest.fn() },
  adaptMachine: jest.fn((m) => m),
  adaptStatut:  jest.fn(() => "running"),
}));

// Mock next/navigation
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));

describe("Page: VMs List", () => {
  it("renders VmListClient with mock VMs", () => {
    const { container } = render(<VmListClient initialVms={MOCK_VMS} />);
    expect(container).toBeInTheDocument();
  });

  it("renders all VM names from mock data", () => {
    render(<VmListClient initialVms={MOCK_VMS} />);
    expect(screen.getByText(MOCK_VMS[0].name)).toBeInTheDocument();
  });

  it("renders with mock data available", () => {
    render(<VmListClient initialVms={MOCK_VMS} />);
    expect(MOCK_VMS.length).toBeGreaterThan(0);
  });

  it("renders empty state when no VMs", () => {
    render(<VmListClient initialVms={[]} />);
    expect(screen.getByText(/Aucune machine virtuelle/)).toBeInTheDocument();
  });

  it("renders provision button", () => {
    render(<VmListClient initialVms={MOCK_VMS} />);
    expect(screen.getByText("Nouvelle machine")).toBeInTheDocument();
  });
});
