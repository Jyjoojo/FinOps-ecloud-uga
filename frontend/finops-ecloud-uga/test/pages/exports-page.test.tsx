import { render, screen } from "@testing-library/react";
import { ExportsClient } from "@/components/exports-client";

// Mock lib/api — pas utilisé dans ExportsClient mais évite les erreurs d'import
jest.mock("@/lib/api", () => ({}));

describe("Page: Exports", () => {
  it("renders the page without crashing", () => {
    const { container } = render(<ExportsClient />);
    expect(container).toBeInTheDocument();
  });

  it("renders document element", () => {
    const { container } = render(<ExportsClient />);
    expect(container.firstChild).toBeTruthy();
  });

  it("renders export buttons", () => {
    render(<ExportsClient />);
    expect(screen.getByText("Download CSV")).toBeInTheDocument();
  });

  it("renders the Data Exports heading", () => {
    render(<ExportsClient />);
    expect(screen.getByText("Data Exports")).toBeInTheDocument();
  });
});
