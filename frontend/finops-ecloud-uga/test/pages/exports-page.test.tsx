import { render, screen } from "@testing-library/react";
import ExportsPage from "@/app/exports/page";

describe("Page: Exports", () => {
  it("renders the page without crashing", () => {
    const { container } = render(<ExportsPage />);
    expect(container).toBeInTheDocument();
  });

  it("renders document element", () => {
    const { container } = render(<ExportsPage />);
    expect(container.firstChild).toBeTruthy();
  });
});
