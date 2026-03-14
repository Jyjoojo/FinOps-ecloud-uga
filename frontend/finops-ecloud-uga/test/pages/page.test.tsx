import { render, screen } from "@testing-library/react";
import DashboardPage from "@/app/page";
import { MOCK_DASHBOARD_SUMMARY } from "@/lib/mock-data";

describe("Page: Dashboard / Home", () => {
  it("renders the page header", () => {
    render(<DashboardPage />);
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(
      screen.getByText("System-wide resource usage and financial summary.")
    ).toBeInTheDocument();
  });

  it("displays stat card titles", () => {
    render(<DashboardPage />);
    expect(screen.getByText("Total Instances")).toBeInTheDocument();
    expect(screen.getByText("Aggregate CPU")).toBeInTheDocument();
    expect(screen.getByText("Total Storage")).toBeInTheDocument();
    expect(screen.getByText("Monthly Run Rate")).toBeInTheDocument();
  });

  it("displays correct summary values", () => {
    render(<DashboardPage />);
    expect(screen.getByText(String(MOCK_DASHBOARD_SUMMARY.totalVms))).toBeInTheDocument();
    expect(
      screen.getByText(`${MOCK_DASHBOARD_SUMMARY.totalCpu} Cores`)
    ).toBeInTheDocument();
    expect(
      screen.getByText(`${MOCK_DASHBOARD_SUMMARY.totalStorage} GB`)
    ).toBeInTheDocument();
  });

  it("renders Resource Utilization Trend section", () => {
    render(<DashboardPage />);
    expect(screen.getByText("Resource Utilization Trend")).toBeInTheDocument();
  });

  it("renders Recent Activity section", () => {
    render(<DashboardPage />);
    expect(screen.getByText("Recent Activity")).toBeInTheDocument();
  });

  it("calculates and displays monthly run rate", () => {
    render(<DashboardPage />);
    const expectedMonthlyRate = `$${(MOCK_DASHBOARD_SUMMARY.totalCost * 730).toFixed(2)}`;
    expect(screen.getByText(expectedMonthlyRate)).toBeInTheDocument();
  });

  it("displays trend indicators", () => {
    render(<DashboardPage />);
    expect(screen.getByText("+12%")).toBeInTheDocument();
  });
});
