import React from "react";
import { render } from "@testing-library/react";
import { DashboardChart } from "@/components/dashboard-chart";

// Mock recharts to avoid dimension warnings in tests
jest.mock("recharts", () => {
  const originalModule = jest.requireActual("recharts");
  return {
    ...originalModule,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div className="responsive-container">{children}</div>
    ),
  };
});

describe("DashboardChart", () => {
  const mockData = [
    { date: "2024-01-01", cpu: 45, ram: 60 },
    { date: "2024-01-02", cpu: 52, ram: 65 },
    { date: "2024-01-03", cpu: 48, ram: 58 },
  ];

  it("renders without crashing", () => {
    const { container } = render(<DashboardChart data={mockData} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders with correct dimensions styles", () => {
    const { container } = render(<DashboardChart data={mockData} />);
    const chartDiv =
      container.querySelector("div.h-\\[350px\\]") ||
      container.querySelector("[class*='h-']");
    expect(chartDiv).toBeInTheDocument();
  });

  it("handles empty data gracefully", () => {
    const { container } = render(<DashboardChart data={[]} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders with full width", () => {
    const { container } = render(<DashboardChart data={mockData} />);
    const chartDiv = container.querySelector("[class*='w-full']");
    expect(chartDiv).toBeInTheDocument();
  });
});
