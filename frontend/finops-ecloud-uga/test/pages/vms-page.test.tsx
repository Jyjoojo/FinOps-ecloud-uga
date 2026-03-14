import { render, screen } from "@testing-library/react";
import VmsPage from "@/app/vms/page";
import { MOCK_VMS } from "@/lib/mock-data";

describe("Page: VMs List", () => {
  it("renders the page without crashing", () => {
    const { container } = render(<VmsPage />);
    expect(container).toBeInTheDocument();
  });

  it("renders document element", () => {
    const { container } = render(<VmsPage />);
    expect(container.firstChild).toBeTruthy();
  });

  it("renders with mock data available", () => {
    render(<VmsPage />);
    expect(MOCK_VMS.length).toBeGreaterThan(0);
  });
});
