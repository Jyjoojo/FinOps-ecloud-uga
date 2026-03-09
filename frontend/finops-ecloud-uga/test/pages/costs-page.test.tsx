import { render, screen } from "@testing-library/react";
import CostsPage from "@/app/costs/page";
import { MOCK_DASHBOARD_SUMMARY } from "@/lib/mock-data";

describe("Page: Cost Analysis", () => {
  it("renders the page header", () => {
    render(<CostsPage />);
    expect(screen.getByText("Cost Analysis")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Financial breakdown and forecasting for infrastructure."
      )
    ).toBeInTheDocument();
  });

  it("displays estimated monthly cost", () => {
    render(<CostsPage />);
    expect(screen.getByText("Estimated Monthly")).toBeInTheDocument();
    const expectedCost = `$${(MOCK_DASHBOARD_SUMMARY.totalCost * 730).toFixed(2)}`;
    expect(screen.getByText(expectedCost)).toBeInTheDocument();
  });

  it("displays cost optimization insight section", () => {
    render(<CostsPage />);
    expect(screen.getByText("Cost Optimization Insight")).toBeInTheDocument();
  });

  it("shows trend indicator", () => {
    render(<CostsPage />);
    expect(screen.getByText("+2.4% vs last month")).toBeInTheDocument();
  });

  it("displays currency formatted costs", () => {
    render(<CostsPage />);
    const expectedCost = `$${(MOCK_DASHBOARD_SUMMARY.totalCost * 730).toFixed(2)}`;
    expect(screen.getByText(expectedCost)).toBeInTheDocument();
  });
});
