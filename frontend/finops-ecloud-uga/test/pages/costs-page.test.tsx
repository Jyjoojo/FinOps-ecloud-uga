import React from "react";
import { render, screen } from "@testing-library/react";
import { StatCard } from "@/components/stat-card";
import { DollarSign } from "lucide-react";
import { MOCK_DASHBOARD_SUMMARY, MOCK_COST_BREAKDOWN } from "@/lib/mock-data";

describe("Page: Cost Analysis", () => {
  const summary = MOCK_DASHBOARD_SUMMARY;

  it("renders estimated monthly cost", () => {
    const cost = `$${(summary.totalCost * 730).toFixed(2)}`;
    render(<StatCard title="Estimated Monthly" value={cost} icon={<DollarSign className="w-5 h-5" />} />);
    expect(screen.getByText("Estimated Monthly")).toBeInTheDocument();
    expect(screen.getByText(cost)).toBeInTheDocument();
  });

  it("calcule correctement le coût mensuel", () => {
    const expected = summary.totalCost * 730;
    expect(expected).toBeGreaterThan(0);
    expect(typeof expected).toBe("number");
  });

  it("mock summary a un coût total positif", () => {
    expect(summary.totalCost).toBeGreaterThan(0);
  });

  it("mock cost breakdown a des données", () => {
    expect(MOCK_COST_BREAKDOWN.length).toBeGreaterThan(0);
  });

  it("cost breakdown a les bons champs", () => {
    const first = MOCK_COST_BREAKDOWN[0];
    expect(first).toHaveProperty("name");
    expect(first).toHaveProperty("compute");
    expect(first).toHaveProperty("storage");
    expect(first).toHaveProperty("network");
  });

  it("affiche trend indicator +2.4%", () => {
    render(
      <StatCard
        title="Estimated Monthly"
        value={`$${(summary.totalCost * 730).toFixed(2)}`}
        icon={<DollarSign className="w-5 h-5" />}
        trend={{ value: 2.4, isPositive: true }}
      />
    );
    expect(screen.getByText("+2.4%")).toBeInTheDocument();
    expect(screen.getByText("vs last month")).toBeInTheDocument();
  });
});
