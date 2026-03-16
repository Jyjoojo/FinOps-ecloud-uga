import React from "react";
import { render, screen } from "@testing-library/react";
import { VmListClient } from "@/components/vm-list-client";
import { MOCK_VMS } from "@/lib/mock-data";

// Mock next/link
jest.mock("next/link", () => {
  const Link = ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
  Link.displayName = "Link";
  return Link;
});

// @/lib/api est résolu vers lib/__mocks__/api.ts via jest.config moduleNameMapper
// Pas besoin de jest.mock ici — l'import dans VmListClient utilise déjà le mock

describe("Page: VMs List", () => {
  it("renders VmListClient without crashing", () => {
    const { container } = render(<VmListClient initialVms={MOCK_VMS} />);
    expect(container).toBeInTheDocument();
  });

  it("renders first VM name", () => {
    render(<VmListClient initialVms={MOCK_VMS} />);
    expect(screen.getByText(MOCK_VMS[0].name)).toBeInTheDocument();
  });

  it("renders all VM names", () => {
    render(<VmListClient initialVms={MOCK_VMS} />);
    MOCK_VMS.forEach((vm) => {
      expect(screen.getByText(vm.name)).toBeInTheDocument();
    });
  });

  it("renders empty state when no VMs", () => {
    render(<VmListClient initialVms={[]} />);
    expect(screen.getByText(/Aucune machine virtuelle/)).toBeInTheDocument();
  });

  it("renders provision button", () => {
    render(<VmListClient initialVms={MOCK_VMS} />);
    expect(screen.getByText("Provision Instance")).toBeInTheDocument();
  });

  it("mock data has VMs", () => {
    expect(MOCK_VMS.length).toBeGreaterThan(0);
  });
});
